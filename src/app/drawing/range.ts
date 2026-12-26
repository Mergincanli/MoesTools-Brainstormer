// The test range: the unit drives on it by itself, or you drive it. It shows how the parts move and shoot. The numbers are
// only for this page: the cards have no damage or speed figures.
import { drawUnit, scaleOf, turnsWhole, PAINT } from './draw.ts'
import { GEAR, TWIST } from './gear.ts'
import type {
  Bullet, DrawnUnit, Effect, Foe, FoeKind, GearAction, GunOnRange, Lob, Mine, Mouth, Point, Pos, Prop, RangeInfo, RangeUnit, RangeView, Shot, ShotSource,
  Side, Trace, Weapon, World, Zone,
} from './types.ts'

export type { RangeInfo } from './types.ts'

/** What makeRange returns. */
export type Range = ReturnType<typeof makeRange>

const W = 2300
const H = 1500
const TAU = Math.PI * 2
const SPEED: Record<string, number> = { 'very-slow': 70, slow: 100, medium: 145, fast: 195, 'very-fast': 250 }
const REACH: Record<string, number> = { melee: 80, short: 210, medium: 360, long: 560, 'off-screen': 620 }
/** The colour of each weapon family's shots. */
const COLOR: Record<string, string> = {
  'small-arms': '#ffe08a', 'machine-gun': '#ffe08a', shotgun: '#ffd28a', sniper: '#fff3c4', autocannon: '#ffc76a', cannon: '#ffd05a', artillery: '#ffb347',
  rockets: '#ff9a4a', 'guided-missiles': '#ff9a4a', flak: '#ffcf8a', flamethrower: '#ff8a2a', tesla: '#7fdcff', laser: '#ff4f70', prism: '#ffffff',
  cryo: '#cdf4ff', plasma: '#ff7fd0', sonic: '#efeaff', blades: '#ffffff', chemical: '#a6e84a', explosives: '#ff7a4a', bombs: '#ffb347', emp: '#8ab8ff',
  drain: '#ff86b9', railgun: '#bfe9ff', magnetic: '#ff6a5a', nanites: '#b4e06a', psionic: '#d68bff', 'drone-launcher': '#ffe08a',
  'repair-tool': '#6be08a', adaptive: '#ffd05a',
}
/** How each weapon family fires, when the way to fire does not say. */
const WAY: Record<string, string> = {
  'small-arms': 'stream', 'machine-gun': 'stream', shotgun: 'cone', sniper: 'single', autocannon: 'stream', cannon: 'single', artillery: 'burst',
  rockets: 'clip', 'guided-missiles': 'guided', flak: 'burst', flamethrower: 'cone', tesla: 'arc', laser: 'arc', prism: 'arc', cryo: 'cone',
  plasma: 'single', sonic: 'ring', blades: 'melee', chemical: 'cone', explosives: 'burst', bombs: 'burst', emp: 'ring', drain: 'arc',
  railgun: 'single', magnetic: 'arc', nanites: 'cone', psionic: 'arc', 'drone-launcher': 'guided', 'repair-tool': 'arc', adaptive: 'single',
}
/** The walls, as [x, y, width, height]. */
const WALLS: [number, number, number, number][] = [
  [620, 330, 210, 44], [620, 330, 44, 190], [1420, 300, 44, 260], [1200, 980, 300, 44], [500, 1010, 44, 220], [1700, 760, 200, 44],
  [980, 560, 90, 90], [1820, 1130, 80, 80], [330, 640, 80, 80],
]
/** What stands around and breaks, by kind. */
const PROPS: Record<Prop['kind'], [number, number][]> = {
  crate: [[690, 420], [735, 450], [1290, 955], [1318, 950], [1760, 830], [566, 1060], [1492, 350], [1500, 380], [1095, 640]],
  barrel: [[712, 392], [1255, 1048], [1490, 470], [1850, 826], [480, 990], [430, 690], [960, 700], [1092, 600], [1800, 1170]],
  tree: [
    [180, 180], [240, 140], [150, 260], [2100, 200], [2160, 260], [2050, 150], [200, 1300], [140, 1230], [260, 1360], [2120, 1330], [2060, 1390], [1500, 180],
    [900, 160], [640, 1380], [1700, 1390], [420, 420], [1960, 620], [780, 250],
  ],
}
/** How big each is, and how much it takes. */
const PROP: Record<Prop['kind'], { r: number; hp: number }> = { crate: { r: 13, hp: 30 }, barrel: { r: 9, hp: 12 }, tree: { r: 8, hp: 40 } }
/** The ground's colours, for each side. */
const GROUND: Partial<Record<Side, [string, string, string]>> = {
  soviet: ['#d6d0c4', '#c6bfb1', '#e7e2d8'],
  allied: ['#dcc89d', '#ccb688', '#e8d8b4'],
  empire: ['#c2c49a', '#b1b487', '#d1d3b0'],
}
/** How fast what drives on tracks, wheels or wings turns. */
const TURN_RATE: Record<string, number> = { tracks: 2.6, wheels: 3, jet: 1.9, airship: .9 }
/** How fast everything else reaches the speed it wants. */
const GRIP: Record<string, number> = { hover: 1.5, rotor: 2.4, foot: 9, 'legs-biped': 6, 'legs-multi': 8 }
/** How fast the heavy main guns turn. */
const TRAVERSE: Record<string, number> = { cannon: 4, artillery: 3 }

/** The same angle, between minus and plus half a turn. */
const ang = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
/** The distance between two places. */
const near = (a: Pos, b: Pos) => Math.hypot(a.x - b.x, a.y - b.y)
/** The angle a turned towards `to`, by max at most. */
const turn = (a: number, to: number, max: number) => a + Math.max(-max, Math.min(max, ang(to - a)))
/** A number between a and b. */
const rnd = (a: number, b: number) => a + Math.random() * (b - a)
/** A weapon family's colour; every family has one. */
const colour = (fam: string) => COLOR[fam]!

/** A test range on the canvas. view: draws it in 3D, under the canvas; without one it is drawn flat, on the canvas. */
export function makeRange(canvas: HTMLCanvasElement, view: RangeView | null = null) {
  const g = canvas.getContext('2d')!
  /** The unit and what the page asked for. meta is replaced by set() before anything reads it. */
  const st: { u: DrawnUnit | null; meta: RangeInfo; only: string | null; auto: boolean; on: boolean; onmode?: ((auto: boolean) => void) | undefined } = {
    u: null, meta: { signatureName: '' }, only: null, auto: true, on: false,
  }
  let left = 0
  let me: RangeUnit
  let foes: Foe[] = []
  let shots: Shot[] = []
  let fx: Effect[] = []
  let zones: Zone[] = []
  let mines: Mine[] = []
  let props: Prop[] = []
  /** Where the unit aims now. */
  let aimed: Pos = { x: 0, y: 0 }
  /** For a still picture: where it keeps aiming, and how close the picture is. */
  let posed: (Pos & { low: boolean }) | null = null
  /** Shots that come again later (echo and shadow twin). */
  let later: { at: number; f: () => void; done?: boolean }[] = []
  let keys = new Set<string>()
  let mouse: Pos & { l: boolean; r: boolean; seen: boolean; touch?: boolean } = { x: 0, y: 0, l: false, r: false, seen: false }
  let cam = { x: 0, y: 0 }
  let last = 0
  let t = 0
  let floor: HTMLCanvasElement | undefined
  let raf = 0
  let visible = true
  let zoom = 1
  let w = 0
  let h = 0

  /** The unit set on the range. */
  const unit = () => st.u!

  /** Paints the ground and the walls once, on a canvas of its own. */
  function paint(side: Side) {
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const q = c.getContext('2d')!
    const [a, b, d] = GROUND[side]!
    // Its own dice, so the ground looks the same every time.
    let seed = 7
    const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    q.fillStyle = a
    q.fillRect(0, 0, W, H)
    // Patches and grit.
    for (let i = 0; i < 260; i++) {
      q.globalAlpha = .28
      q.fillStyle = r() > .5 ? b : d
      q.beginPath()
      q.ellipse(r() * W, r() * H, 20 + r() * 90, 12 + r() * 50, r() * 3, 0, 7)
      q.fill()
    }
    q.globalAlpha = .5
    for (let i = 0; i < 1500; i++) {
      q.fillStyle = r() > .5 ? b : d
      q.fillRect(r() * W, r() * H, 3, 3)
    }
    // The painted lines and circles.
    q.globalAlpha = .55
    q.strokeStyle = '#ffffff'
    q.lineWidth = 6
    q.setLineDash([34, 26])
    q.beginPath()
    q.moveTo(0, 780)
    q.lineTo(W, 780)
    q.moveTo(1120, 0)
    q.lineTo(1120, H)
    q.stroke()
    q.setLineDash([])
    for (const x of [140, 260, 380]) {
      q.beginPath()
      q.arc(1120, 780, x, 0, TAU)
      q.stroke()
    }
    // Old tracks.
    q.globalAlpha = .16
    q.strokeStyle = '#000'
    q.lineWidth = 15
    q.setLineDash([9, 7])
    for (const [x, y] of [[200, 200], [1500, 1250], [1900, 380]] as const) {
      q.beginPath()
      q.moveTo(x, y)
      q.bezierCurveTo(x + 260, y + 60, x + 160, y + 220, x + 480, y + 180)
      q.stroke()
    }
    q.setLineDash([])
    q.globalAlpha = 1
    for (const [x, y, ww, hh] of WALLS) {
      q.fillStyle = '#00000038'
      q.fillRect(x + 9, y + 13, ww, hh)
      q.fillStyle = '#6e747b'
      q.fillRect(x, y, ww, hh)
      q.fillStyle = '#8b929a'
      q.fillRect(x + 5, y + 5, ww - 10, hh - 14)
      q.strokeStyle = '#16181c'
      q.lineWidth = 3
      q.strokeRect(x, y, ww, hh)
    }
    return c
  }

  /** True when something of radius r at (x, y) is in a wall or off the range. */
  const wall = (x: number, y: number, r = 0) =>
    x < r || y < r || x > W - r || y > H - r || WALLS.some(([a, b, c, d]) => x > a - r && x < a + c + r && y > b - r && y < b + d + r)

  /** The four kinds of targets. */
  const KIND: Record<FoeKind, { hp: number; r: number; v: number; air?: boolean; u: DrawnUnit }> = {
    soldier: { hp: 34, r: 15, v: 34, u: { side: 'dummy', cls: 'infantry', plan: 'humanoid', base: 'foot', size: 'small', main: 'rifle', parts: [] } },
    truck: { hp: 95, r: 36, v: 62, u: { side: 'dummy', cls: 'vehicle', plan: 'open-mount', base: 'wheels', size: 'small', main: 'mg', parts: [] } },
    tank: { hp: 230, r: 48, v: 30, u: { side: 'dummy', cls: 'vehicle', plan: 'hull-turret', base: 'tracks', size: 'medium', main: 'cannon', parts: [] } },
    drone: { hp: 45, r: 24, v: 90, air: true, u: { side: 'dummy', cls: 'drone', plan: 'micro-bot', base: 'rotor', size: 'medium', main: 'mg', parts: [] } },
  }

  /** A fresh target of a kind. */
  function foe(kind: FoeKind, x: number, y: number): Foe {
    return { kind, ...KIND[kind], full: KIND[kind].hp, x, y, a: rnd(0, TAU), go: 0, vx: 0, vy: 0, slow: 0, held: 0, burn: 0, mark: 0, hit: 0, roll: 0, gone: 0 }
  }

  /** Puts the targets in their starting places. */
  function people() {
    const places: [FoeKind, number, number][] = [
      ['soldier', 1390, 640], ['soldier', 1425, 690], ['soldier', 1370, 715], ['truck', 860, 900], ['tank', 1560, 860], ['drone', 1000, 420],
      ['soldier', 760, 620], ['tank', 720, 1200], ['truck', 1650, 520], ['drone', 1520, 1150], ['soldier', 1010, 1020], ['soldier', 1050, 1050],
      ['soldier', 1560, 420], ['truck', 1330, 1060],
    ]
    foes = places.map(x => foe(...x))
  }

  /** Puts a unit on the range, fresh, in the middle of it. */
  function set(u: DrawnUnit, meta: RangeInfo) {
    const same = st.u?.side === u.side && floor
    st.u = u
    st.meta = meta
    if (view) view.set(u, { x: W, y: H }, WALLS)
    else if (!same) floor = paint(u.side)
    props = (Object.keys(PROPS) as Prop['kind'][]).flatMap(kind => PROPS[kind].map(([x, y], i) => ({ kind, x, y, ...PROP[kind], a: i * 2.4, down: 0, age: 9 })))
    me = {
      x: 1120, y: 780, a: -.4, aim: -.4, vx: 0, vy: 0, roll: 0, recoil: 0, steer: 0, way: 0, dash: 0, hide: 0, safe: 0, rooted: 0, q: 0, hits: 0, shots: 0,
      still: 0, speed: 0, pull: 0, power: 1, boost: 1, nimble: 1, grip: 1, plates: 0, clock: {}, wire: [], path: [], parks: [], muzzle: { x: 1120, y: 780 },
      works: [], main: null, second: null, guns: [],
    }
    mines = []
    later = []
    me.works = u.parts
      .map(p => p.kind === 'twist' ? TWIST[p.id] : p.kind === 'fitting' ? GEAR[p.id] : null)
      .filter((f): f is GearAction => Boolean(f))
    shots = []
    fx = []
    zones = []
    people()
    cam = { x: me.x, y: me.y }
    /** A weapon of a family; none without a family. */
    const arm = (fam: string | undefined, way: string | undefined, reach: string | null | undefined): Weapon | null => fam
      ? { fam, way: way ?? WAY[fam] ?? 'single', reach: REACH[reach ?? ''] ?? 340, cd: 0, ramp: 0, charge: 0, mag: 3, load: 0, held: 0, step: 0 }
      : null
    me.main = arm(meta.main, meta.fire, meta.reach)
    me.second = arm(meta.second, undefined, meta.reach2)
    // Every gun has a family, so each has a weapon.
    me.guns = u.parts
      .filter(p => p.kind === 'gun')
      .map(p => ({ p, a: arm(p.family, undefined, 'medium')!, ang: p.at === 'rear' ? Math.PI : 0, two: [-.5, .5], cd: 0 }))
    resize()
    draw()
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches || !st.auto) start()
  }

  /** The middle of the part of the canvas that is not covered, in CSS pixels. */
  const midX = () => left + (w - left) / 2

  /** Fits the canvas to its box and picks the zoom for the unit's size. */
  function resize() {
    const b = canvas.getBoundingClientRect()
    const k = Math.min(2, devicePixelRatio || 1)
    w = b.width
    h = b.height
    if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) {
      canvas.width = Math.round(w * k)
      canvas.height = Math.round(h * k)
    }
    view?.size(w, h, left)
    if (st.u) zoom = Math.max(.8, Math.min(2, Math.min(w - left, h * 1.6) * .175 / (125 * scaleOf(st.u))))
  }

  /** Starts the frames, if they do not run. */
  const start = () => {
    if (!st.on) {
      st.on = true
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }
  }

  /** Stops the frames. */
  const stop = () => {
    st.on = false
    cancelAnimationFrame(raf)
  }

  // ---- hits

  /** n bits that fly from (x, y): v their top speed, s their top size. */
  const puff = (x: number, y: number, c: string, n = 6, v = 130, s = 4) => {
    for (let i = 0; i < n && fx.length < 500; i++) {
      const a = rnd(0, TAU)
      const q = rnd(.2, 1) * v
      fx.push({ k: 'dot', x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, life: rnd(.2, .5), full: .5, c, s: rnd(.5, 1) * s })
    }
  }

  /** A ring that shows for a moment. */
  const ring = (x: number, y: number, r: number, c: string, life = .4, wide = 5) => fx.push({ k: 'ring', x, y, r, c, life, full: life, wide })

  /** Effects that only the flat picture needs: the one in 3D has better ones. */
  const flatly = (f: () => void) => { if (!view) f() }

  /** A foe takes damage, and what its family of weapon does besides. */
  function hurt(f: Foe, dmg: number, fam?: string | null, from?: Pos | null) {
    if (f.gone) return
    const kind = fam ?? ''
    f.hp -= dmg * (f.mark > 0 ? 1.5 : 1)
    if (dmg > 4) f.hit = .1
    if (fam === 'cryo') {
      f.slow = 1.4
      f.cold = (f.cold ?? 0) + dmg
      // Enough cold freezes it for a moment.
      if (f.cold > f.full * .5) {
        f.held = 1.2
        f.cold = 0
        ring(f.x, f.y, f.r * 1.6, '#e8fbff')
      }
    }
    if (['tesla', 'nanites', 'chemical'].includes(kind)) f.slow = .7
    if (['flamethrower', 'chemical', 'nanites'].includes(kind)) {
      f.burn = 2.2
      f.flame = kind === 'flamethrower' ? '#ff9a3a' : colour(kind)
    }
    if (fam === 'emp') f.held = Math.max(f.held, f.kind === 'soldier' ? .3 : 1.5)
    if (fam === 'psionic') f.a += .12
    const pushes: Record<string, number> = { cannon: 90, sonic: 210, blades: 130, artillery: 80, railgun: 60, shotgun: 26, magnetic: -120 }
    const push = pushes[kind] ?? 0
    // A magnet pulls, but not through the unit.
    if (push && from && (push > 0 || near(f, me) > f.r + 90)) {
      const a = Math.atan2(f.y - from.y, f.x - from.x)
      const k = push / (f.kind === 'tank' ? 3 : 1)
      f.vx += Math.cos(a) * k
      f.vy += Math.sin(a) * k
    }
    if ((fam === 'drain' || fam === 'repair-tool') && Math.random() < .3) {
      fx.push({ k: 'dot', x: me.x + rnd(-24, 24), y: me.y + rnd(-24, 24), vx: 0, vy: -46, life: .5, full: .5, c: '#6be08a', s: 4 })
    }
    if (f.hp <= 0) {
      f.gone = 3.2
      flatly(() => {
        ring(f.x, f.y, f.r * 2.4, '#ffd27a', .5, 8)
        puff(f.x, f.y, '#ffb347', 16, 210, 6)
        puff(f.x, f.y, '#3a3d42', 12, 90, 9)
      })
    }
  }

  /** A blast of radius r: less damage further out. */
  function boom(x: number, y: number, r: number, dmg: number, fam: string) {
    flatly(() => {
      ring(x, y, r, COLOR[fam] ?? '#ffb347', .35, 7)
      puff(x, y, COLOR[fam] ?? '#ffb347', 12, r * 2.4, 5)
    })
    fx.push({ k: 'blast', x, y, r, fam, c: '', life: .1, full: .1 })
    for (const p of props) if (!p.down && near(p, { x, y }) < r + p.r) knock(p, dmg, { x, y })
    for (const f of foes) {
      const d = near(f, { x, y })
      if (!f.gone && d < r + f.r) hurt(f, dmg * (1 - .5 * d / (r + f.r)), fam, { x, y })
    }
  }

  /** Something that stands around takes damage. from: where it came from. */
  function knock(p: Prop, dmg: number, from: Pos) {
    p.hp -= dmg
    if (p.down || p.hp > 0) return
    p.down = 16
    p.age = 0
    p.a = Math.atan2(p.y - from.y, p.x - from.x)
    fx.push({ k: 'smash', x: p.x, y: p.y, a: p.a, what: p.kind, c: '', life: .1, full: .1 })
    flatly(() => puff(p.x, p.y, '#b08a5a', 6, 120, 4))
    if (p.kind === 'barrel') boom(p.x, p.y, 88, 60, 'explosives')
  }

  /** A weapon hit a foe. Only the main weapon's hits count for what follows. */
  const landed = (f: Foe, w0: ShotSource) => {
    const main = me.main
    if (!main || w0 !== main) return
    me.hits++
    me.target = f
    const act = st.meta.action
    if (act === 'marking-shots') f.mark = 3
    if (act === 'pinning-fire') f.slow = Math.max(f.slow, .8)
    if (act === 'grid-off') f.held = Math.max(f.held, .5)
    if (act === 'double-tap' && f.gone) main.cd = 0
    if (unit().twist === 'swaps-places' && !((me.swap ?? 0) > t) && !f.gone) {
      me.swap = t + 2.5
      ;[me.x, f.x] = [f.x, me.x]
      ;[me.y, f.y] = [f.y, me.y]
      ring(me.x, me.y, 80, '#d68bff', .5, 8)
      ring(f.x, f.y, 80, '#d68bff', .5, 8)
    }
    // Every third hit, the racks that shoot by themselves send four after it.
    if (me.hits % 3 === 0) {
      for (const q of me.guns) {
        if (['bustle-rack', 'shoulder-pod'].includes(q.p.id) && !q.p.hand) {
          for (let i = 0; i < 4; i++) shot(q.a, me.x, me.y, me.a + rnd(-1, 1), { guided: true, to: f, v: 330, dmg: 11, r: 3.4, wait: i * .07 })
        }
      }
    }
  }

  // ---- shots

  /** With an echo or a shadow twin, a shot comes again three seconds later. */
  const again = (f: () => void) => {
    if (['echo-shot', 'shadow-twin'].includes(unit().twist ?? '') && later.length < 200) later.push({ at: t + 3, f })
  }

  /** A shot from (x, y) towards the angle d. */
  function shot(a: ShotSource, x: number, y: number, d: number, o: Partial<Bullet> = {}, echo?: boolean) {
    if (a === me.main && !echo) {
      again(() => shot(a, x, y, d, { ...o, to: null, guided: false }, true))
      o = { ...o, dmg: (o.dmg ?? 12) * me.power, r: (o.r ?? 4) * Math.min(1.8, Math.sqrt(me.power)) }
    }
    shots.push({ w: a, x, y, a: d, v: 720, dmg: 12, r: 4, left: a.reach * 1.15, c: colour(a.fam), fam: a.fam, hop: 0, seen: new Set(), ...o })
  }

  /** A shot in an arc from (x, y) to (tx, ty). */
  function lob(a: ShotSource, x: number, y: number, tx: number, ty: number, o: Partial<Lob> = {}, echo?: boolean) {
    if (a === me.main && !echo) {
      again(() => lob(a, x, y, tx, ty, o, true))
      o = { ...o, dmg: (o.dmg ?? 34) * me.power }
    }
    shots.push({
      w: a, lob: true, x0: x, y0: y, x, y, tx, ty, k: 0, time: .28 + Math.hypot(tx - x, ty - y) / 1100, dmg: 34, r: 6, boom: 74, c: colour(a.fam), fam: a.fam,
      ...o,
    })
  }

  /** A shot without a blast hits something. */
  const struck = (q: Bullet, f?: Foe) => {
    if (!q.soft) fx.push({ k: 'hit', x: q.x, y: q.y, a: q.a, s: q.r, fam: q.fam, c: q.c, life: .1, full: .1, ...(f?.air ? { high: 1 } : {}) })
  }

  /** How far along the line to (tx, ty) a wall stands, as a share; 1: none does. */
  const inWall = (x: number, y: number, tx: number, ty: number) => {
    const n = Math.ceil(Math.hypot(tx - x, ty - y) / 14)
    for (let i = 1; i <= n; i++) if (wall(x + (tx - x) * i / n, y + (ty - y) * i / n)) return i / n
    return 1
  }

  /** A beam for one frame: on the foe nearest the spot, and from it on to two more for some families. */
  function beamTo(a: Weapon, x: number, y: number, aim: number, spot: Pos, dt: number, power = 1) {
    const reach = a.reach * .95
    const can = foes.filter(f => !f.gone && near(f, { x, y }) < reach + f.r)
    const main = can.sort((p, q) => near(p, spot) - near(q, spot))[0]
    const got = main && near(main, spot) < 150 ? main : null
    const end = got ?? { x: x + Math.cos(aim) * reach * .8, y: y + Math.sin(aim) * reach * .8 }
    const cut = inWall(x, y, end.x, end.y)
    const ex = x + (end.x - x) * cut
    const ey = y + (end.y - y) * cut
    fx.push({ k: 'beam', x, y, tx: ex, ty: ey, c: colour(a.fam), life: .05, full: .05, zig: ['tesla', 'emp'].includes(a.fam), wide: (a.fam === 'laser' ? 4 : 5) * power, fam: a.fam, to: cut < 1 ? null : got })
    if (!got || cut < 1) return
    hurt(got, 42 * power * dt, a.fam, { x, y })
    a.tick = (a.tick ?? 0) + dt
    if (a.tick > .4) {
      a.tick = 0
      landed(got, a)
    }
    if (['tesla', 'prism', 'cryo', 'laser'].includes(a.fam) && a.way === 'arc') {
      let from = got
      for (const f of foes.filter(f => f !== got && !f.gone).sort((p, q) => near(p, got) - near(q, got)).slice(0, 2)) {
        if (near(f, from) < 170) {
          fx.push({ k: 'beam', x: from.x, y: from.y, tx: f.x, ty: f.y, c: colour(a.fam), life: .05, full: .05, zig: a.fam === 'tesla', wide: 3, fam: a.fam, to: f })
          hurt(f, 20 * dt, a.fam, from)
          from = f
        }
      }
    }
  }

  /** One weapon for one frame. m: where it leaves, d: where it points, down: the trigger, spot: the cursor. */
  function use(a: Weapon, m: Pos, d: number, down: boolean, spot: Pos, dt: number, big = 1) {
    a.cd -= dt * (me.rooted > 0 ? 1.8 : 1)
    /** What a shot of the main weapon does to the unit and its other guns; k: how hard it kicks back. */
    const kick = (k: number) => {
      if (big !== 1) me.recoil2 = 1
      else {
        me.recoil = 1
        me.quiet = 0
        if (!me.brace) {
          me.vx -= Math.cos(d) * k
          me.vy -= Math.sin(d) * k
        }
        me.shots++
        if (me.shots % 3 === 0) {
          for (const q of me.guns) if (q.p.id === 'shoulder-pod' && q.p.hand) volley(q, spot)
        }
        if (me.shots % 10 === 0) {
          for (const q of me.guns) {
            if (q.p.id === 'under-barrel' && !q.p.hand) boom(m.x + Math.cos(d) * 120, m.y + Math.sin(d) * 120, 60, 30, q.p.family!)
          }
        }
        for (const q of me.guns) if (['coaxial', 'twin-mount', 'wing-guns'].includes(q.p.id)) q.fire = .5
      }
    }
    /** The flash at the barrel. */
    const flash = () => fx.push({ k: 'flash', x: m.x, y: m.y, a: d, life: .07, full: .07, c: colour(a.fam), s: 15 * big, fam: a.fam })
    /** The cursor's distance along the gun, within reach. */
    const spotIn = (): Point => {
      const q = Math.min(a.reach, Math.hypot(spot.x - m.x, spot.y - m.y))
      return [m.x + Math.cos(d) * q, m.y + Math.sin(d) * q]
    }
    switch (a.way) {
      case 'single':
        if (down && a.cd <= 0) {
          a.cd = big === 1 ? 1 : .8
          flash()
          kick(st.meta.action === 'big-kick' ? 330 : 40)
          if (a.fam === 'railgun') {
            // It goes through every foe on its line, up to the first wall.
            const q = inWall(m.x, m.y, m.x + Math.cos(d) * a.reach * 1.2, m.y + Math.sin(d) * a.reach * 1.2) * a.reach * 1.2
            const ex = m.x + Math.cos(d) * q
            const ey = m.y + Math.sin(d) * q
            fx.push({ k: 'beam', x: m.x, y: m.y, tx: ex, ty: ey, c: '#dff5ff', life: .22, full: .22, wide: 7, fam: a.fam, to: null })
            for (const f of foes) {
              const s = (f.x - m.x) * Math.cos(d) + (f.y - m.y) * Math.sin(d)
              const o = Math.abs(-(f.x - m.x) * Math.sin(d) + (f.y - m.y) * Math.cos(d))
              if (!f.gone && s > 0 && s < q && o < f.r + 5) {
                hurt(f, 62, a.fam, m)
                landed(f, a)
              }
            }
          } else shot(a, m.x, m.y, d, { dmg: 46 * big, r: 7 * big, v: 840, trail: true })
        }
        break
      case 'clip':
        if (down && a.cd <= 0) {
          a.mag--
          a.cd = a.mag > 0 ? .16 : 1.4
          if (a.mag <= 0) a.mag = 3
          flash()
          kick(22)
          const slow = ['rockets', 'explosives'].includes(a.fam)
          const blast = ['rockets', 'explosives', 'plasma'].includes(a.fam)
          shot(a, m.x, m.y, d + rnd(-.03, .03), { dmg: 20 * big, r: 5.4 * big, v: slow ? 520 : 800, trail: true, boom: blast ? 46 : 0 })
        }
        break
      case 'stream':
        a.ramp = down ? Math.min(1, a.ramp + dt * .8) : Math.max(0, a.ramp - dt * 2)
        if (down && a.cd <= 0) {
          a.cd = .19 - .12 * a.ramp
          flash()
          kick(3)
          shot(a, m.x, m.y, d + rnd(-.05, .05), { dmg: 5.4 * big, r: 3 * Math.max(.8, big), v: 860 })
        }
        break
      case 'twin':
        a.held = down ? a.held + dt : 0
        if (down && a.cd <= 0) {
          const both = a.held > 1
          a.cd = both ? .85 : .2
          if (both) a.held = 0
          flash()
          kick(both ? 60 : 12)
          a.step ^= 1
          for (const s of both ? [-1, 1] : [a.step ? 1 : -1]) {
            shot(a, m.x - Math.sin(d) * s * 7, m.y + Math.cos(d) * s * 7, d, { dmg: both ? 30 : 11, r: both ? 7 : 4, v: 800 })
          }
        }
        break
      case 'bounce':
        if (down && a.cd <= 0) {
          a.cd = .34
          flash()
          kick(14)
          shot(a, m.x, m.y, d, { dmg: 15, r: 5, v: 640, hop: 2, trail: true, left: a.reach * 2, split: st.meta.action === 'splitting' && big === 1 })
        }
        break
      case 'charge':
        if (down && a.cd <= 0) {
          a.charge = Math.min(1, a.charge + dt * .85)
          fx.push({ k: 'dot', x: m.x, y: m.y, vx: 0, vy: 0, life: .04, full: .04, c: colour(a.fam), s: 5 + a.charge * 15 })
        } else if (a.charge > .12) {
          flash()
          kick(40 * a.charge)
          shot(a, m.x, m.y, d, { dmg: 14 + a.charge * 62, r: 4 + a.charge * 9, v: 900, pierce: a.charge > .9, trail: true })
          a.charge = 0
          a.cd = .4
        }
        break
      case 'burst':
        if (down && a.cd <= 0) {
          const [x, y] = spotIn()
          const walk = ['walking-fire', 'carpet'].includes(st.meta.action ?? '') && big === 1
          const wide = ['scatter', 'delayed-blast'].includes(st.meta.action ?? '') && big === 1
          a.cd = 1
          flash()
          kick(26)
          if (walk) {
            for (let i = 0; i < 4; i++) {
              lob(a, m.x, m.y, m.x + (x - m.x) * (.45 + i * .3), m.y + (y - m.y) * (.45 + i * .3), { k: -i * .16, dmg: 20, boom: 56 })
            }
          } else if (wide) {
            for (let i = 0; i < 6; i++) lob(a, m.x, m.y, x + rnd(-70, 70), y + rnd(-70, 70), { dmg: 12, boom: 40, r: 4, k: -i * .04 })
          } else lob(a, m.x, m.y, x, y, { dmg: 42 * big, boom: 78 * big })
        }
        break
      case 'salvo':
        if (down && a.cd <= 0) {
          // Loads while the trigger is held, one dot for each.
          a.held += dt
          if (a.held > .14 && a.load < 8) {
            a.held = 0
            a.load++
            fx.push({ k: 'text', x: me.x, y: me.y - 58, text: '●'.repeat(a.load), life: .25, full: .25, c: '#fff' })
          }
        } else if (a.load) {
          for (let i = 0; i < a.load; i++) {
            shot(a, m.x, m.y, d + rnd(-.7, .7), {
              dmg: 15, r: 4.6, v: 430, guided: true, to: { x: spot.x + rnd(-40, 40), y: spot.y + rnd(-40, 40) }, trail: true, boom: 42, wait: i * .05,
              left: a.reach * 1.8,
            })
          }
          kick(60)
          a.load = 0
          a.cd = .9
        }
        break
      case 'guided':
        if (down && a.cd <= 0) {
          a.cd = 1.05
          flash()
          kick(20)
          shot(a, m.x, m.y, d, { dmg: 40 * big, r: 5.6, v: 370, guided: true, to: null, trail: true, boom: 52, left: a.reach * 2.2 })
        }
        break
      case 'cone':
        if (down) {
          const wide = big === 1 && Math.hypot(me.vx, me.vy) < 20 ? .1 : .32
          for (let i = 0; i < 2; i++) {
            shot(a, m.x, m.y, d + rnd(-wide, wide), {
              dmg: 2.3 * big, r: rnd(5, 11) * (big < 1 ? .7 : 1), v: rnd(330, 470), left: Math.min(a.reach, 260) * (wide < .2 ? 1.35 : 1), soft: true,
              zone: Math.random() < .03 && ['flamethrower', 'chemical', 'nanites'].includes(a.fam),
            })
          }
          if (a.cd <= 0) {
            a.cd = .3
            kick(4)
          }
        }
        break
      case 'arc':
        if (down) {
          beamTo(a, m.x, m.y, d, spot, dt, big)
          if (a.cd <= 0) {
            a.cd = .3
            kick(0)
          }
        }
        break
      case 'melee':
        if (down && a.cd <= 0) {
          a.cd = .55
          kick(-70)
          fx.push({ k: 'swing', x: me.x, y: me.y, a: d, r: 95 * scaleOf(unit()), life: .2, full: .2, c: '#fff' })
          for (const f of foes) {
            if (!f.gone && !f.air && near(f, me) < 100 * scaleOf(unit()) + f.r && Math.abs(ang(Math.atan2(f.y - me.y, f.x - me.x) - d)) < 1.3) {
              hurt(f, 34 + Math.hypot(me.vx, me.vy) * .12, a.fam, me)
              landed(f, a)
              fx.push({ k: 'hit', x: f.x - Math.cos(d) * f.r * .7, y: f.y - Math.sin(d) * f.r * .7, a: d, s: 8, fam: a.fam, c: '#fff', life: .1, full: .1 })
            }
          }
        }
        break
      case 'ring':
        if (down && a.cd <= 0) {
          a.cd = 1.15
          kick(0)
          const r = Math.max(150, a.reach * .62) * Math.max(.6, big)
          flatly(() => ring(me.x, me.y, r, colour(a.fam), .45, 9))
          fx.push({ k: 'wave', x: me.x, y: me.y, r, fam: a.fam, c: colour(a.fam), life: .55, full: .55 })
          for (const f of foes) {
            if (!f.gone && near(f, me) < r + f.r) {
              hurt(f, 20 * big, a.fam, me)
              landed(f, a)
            }
          }
        }
        break
    }
  }

  // ---- the extra guns: by themselves, or with your fire button when you fire them (hand)

  /** Four guided rockets from a rack, to about one place. */
  const volley = (q: GunOnRange, to: Pos) => {
    for (let i = 0; i < 4; i++) {
      shot(q.a, me.x, me.y, me.a + rnd(-1, 1), {
        guided: true, to: { x: to.x + rnd(-24, 24), y: to.y + rnd(-24, 24) }, v: 330, dmg: 11, r: 3.4, wait: i * .07, boom: 34, trail: true,
      })
    }
  }

  /** What an extra gun can aim at: a foe, or a point. */
  type Target = Pos & { r: number; air?: boolean }

  /** One extra gun for one frame. */
  function own(q: GunOnRange, dt: number, down: boolean, spot: Pos) {
    const p = q.p
    const hand = p.hand
    /** What its angles are measured from: the gun on a body that turns whole, else the body. */
    const frame = turnsWhole(unit()) ? me.aim : me.a
    const moving = Math.hypot(me.vx, me.vy) > 25
    q.cd -= dt
    q.fire = Math.max(0, (q.fire ?? 0) - dt)
    q.long = down ? (q.long ?? 0) + dt : 0
    /** The angle to a target, from the frame. */
    const to = (f: Pos) => ang(Math.atan2(f.y - me.y, f.x - me.x) - frame)
    const cursor: Target = { x: spot.x, y: spot.y, r: 4 }
    /** The nearest foe within reach that ok allows. */
    const closest = (ok: (f: Foe, a: number) => boolean, reach = 300) =>
      foes.filter(f => !f.gone && near(f, me) < reach + f.r && ok(f, to(f))).sort((a, b) => near(a, me) - near(b, me))[0]
    /** What the gun shoots at. By itself: the nearest enemy it may shoot. In your hands: your cursor, while you fire and it lies where the gun can turn. */
    const pick = (ok: (f: Target, a: number) => boolean, reach?: number) => hand ? (down && ok(cursor, to(cursor)) ? cursor : undefined) : closest(ok, reach)
    /** Fires at a target, when the gun is ready. */
    const pop = (f: Target) => {
      const d = Math.atan2(f.y - me.y, f.x - me.x)
      if (q.cd > 0) return
      const slow = ['burst', 'guided', 'single', 'clip', 'ring', 'melee'].includes(q.a.way)
      q.cd = slow ? .9 : .13
      const s = 24 * scaleOf(unit())
      const x = me.x + Math.cos(d) * s
      const y = me.y + Math.sin(d) * s
      if (q.a.way === 'burst' && !f.air) lob(q.a, x, y, f.x, f.y, { dmg: 18, boom: 48, r: 4 })
      else if (q.a.way === 'arc') beamTo({ ...q.a, reach: 420 }, x, y, d, f, .13, .6)
      else if (q.a.way === 'cone') {
        for (let i = 0; i < 3; i++) shot(q.a, x, y, d + rnd(-.25, .25), { dmg: 2, r: rnd(4, 8), v: 380, left: 210, soft: true })
      } else {
        shot(q.a, x, y, d + rnd(-.04, .04), { dmg: slow ? 20 : 4, r: slow ? 5 : 2.6, v: 780, left: 420, guided: q.a.way === 'guided', to: f })
      }
    }
    /** Turns to a target and fires once it points at it. */
    const face = (f: Target | false | undefined) => {
      if (f) {
        q.ang = turn(q.ang, to(f), dt * (p.draw === 'bigtur' ? 3 : 5))
        if (Math.abs(ang(q.ang - to(f))) < .25) pop(f)
      }
    }
    const forward = { x: me.x + Math.cos(frame) * 300, y: me.y + Math.sin(frame) * 300, r: 4 }
    if (p.draw === 'sponson') {
      // One gun on each side, each with its own half to shoot into.
      for (const s of [0, 1] as const) {
        const f = p.id === 'wing-guns' ? null : pick((_, a) => (s ? a > .5 && a < 2.6 : a < -.5 && a > -2.6), 260)
        if (f) {
          q.two[s] = turn(q.two[s], to(f), dt * 6)
          pop(f)
        } else q.two[s] = turn(q.two[s], p.id === 'wing-guns' ? 0 : s ? .6 : -.6, dt * 3)
      }
      if (p.id === 'wing-guns' && q.fire && q.cd <= 0) {
        q.cd = .1
        for (const s of [-1, 1]) shot(q.a, me.x - Math.sin(me.a) * 40 * s, me.y + Math.cos(me.a) * 40 * s, me.a, { dmg: 4, r: 3, v: 860 })
      }
      q.show = q.two
      return
    }
    if (p.id === 'belly-gun') {
      // Fires while the body turns, to the sides.
      const spin = Math.abs(ang(me.a - (q.was ?? me.a))) / dt
      q.was = me.a
      q.spin = (q.spin ?? 0) + (spin - (q.spin ?? 0)) * Math.min(1, dt * 6)
      const f = q.spin > .5 && pick((_, a) => Math.abs(a) > .7 && Math.abs(a) < 2.5, 380)
      if (f) pop(f)
      return
    }
    if (hand && ['bustle-rack', 'under-barrel'].includes(p.id)) {
      // Fired by holding the button for a second.
      if (q.long > 1 && q.cd <= 0) {
        q.cd = 5
        q.long = 0
        if (p.id === 'bustle-rack') volley(q, spot)
        else lob(q.a, me.muzzle.x, me.muzzle.y, spot.x, spot.y, { dmg: 34, boom: 66 })
      }
      return
    }
    if (p.draw === 'coax') {
      if (q.fire && q.cd <= 0) {
        q.cd = .12
        const cone = q.a.way === 'cone'
        shot(q.a, me.muzzle.x, me.muzzle.y, me.aim + rnd(-.05, .05), { dmg: 4, r: 3, v: 860, soft: cone, left: cone ? 220 : 420 })
      }
      return
    }
    if (p.id === 'roof-gun') {
      face(hand
        ? down && foes.filter(f => f.air && !f.gone && near(f, spot) < 130 && near(f, me) < 520).sort((a, b) => near(a, spot) - near(b, spot))[0]
        : closest(f => !!f.air, 440))
    } else if (p.id === 'rear-turret' || p.id === 'tail-gun') face(pick((_, a) => Math.abs(a) > 1.4, 290))
    else if (p.id === 'bow-gun') {
      if (hand) face(down && forward)
      else if (moving) face(closest((f, a) => Math.abs(a) < .7 && !f.air, 300))
    } else if (p.id === 'chest-gun' || p.id === 'sting') {
      if (!hand || down) face(closest(() => true, 130))
    } else if (p.id === 'bustle-rack' || p.id === 'shoulder-pod') q.ang = turn(q.ang, 0, dt)
    else if (p.id === 'backpack-gun') {
      if (!moving) face(pick(() => true, 360))
    } else face(pick(f => f !== me.target || foes.every(x => x === f || x.gone), 400))
    q.show = q.ang
  }

  // ---- the signature, by what kind of ability it is

  /** Uses the signature ability at the spot, when it is ready. */
  function signature(spot: Pos) {
    if (me.q > 0) return
    me.q = 5
    const c = PAINT[unit().side].glow
    const k = st.meta.signature
    const d = Math.atan2(spot.y - me.y, spot.x - me.x)
    fx.push({ k: 'text', x: me.x, y: me.y - 74, text: st.meta.signatureName, life: 1.3, full: 1.3, c: '#fff' })
    const a = { fam: st.meta.main ?? 'cannon', reach: 700 }
    if (k === 'control' || k === 'infiltration' || k === 'conversion') {
      ring(spot.x, spot.y, 150, c, .7, 10)
      for (const f of foes) {
        if (!f.gone && near(f, spot) < 160) {
          f.held = 2.6
          if (k === 'conversion') f.mark = 5
        }
      }
    } else if (k === 'mobility') {
      me.dash = .28
      me.dashA = d
    } else if (k === 'stealth-deception') me.hide = 4
    else if (k === 'defence') me.safe = 3.5
    else if (k === 'support' || k === 'transport-garrison' || k === 'progression') {
      ring(me.x, me.y, 230, '#6be08a', .8, 10)
      me.rooted = 3.5
    } else if (k === 'area') zones.push({ x: spot.x, y: spot.y, r: 120, life: 5, c: COLOR[st.meta.main ?? ''] ?? c })
    else if (k === 'summon') me.pets = Array.from({ length: 3 }, (_, i) => ({ i, life: 8, cd: i * .2 }))
    else if (k === 'mode-change') {
      me.rooted = 4
      ring(me.x, me.y, 100, c, .5, 8)
    } else {
      for (let i = 0; i < 3; i++) {
        shot(a, me.muzzle.x, me.muzzle.y, d + (i - 1) * .06, { dmg: 60, r: 10, v: 900, trail: true, boom: 80, left: 700, wait: i * .1 })
      }
    }
  }

  /** The place on the ground under the cursor. */
  const under = (): Pos => posed ?? view?.under(mouse.x, mouse.y) ?? { x: cam.x + (mouse.x - midX()) / zoom, y: cam.y + (mouse.y - h / 2) / zoom }

  /** Moves the whole range on by dt seconds. */
  function step(dt: number) {
    t += dt
    const u = unit()
    const s = scaleOf(u)
    const v = (SPEED[u.speed ?? ''] ?? 145) * me.boost * (1 - (st.meta.slower ?? 0) / 100)
    const before = Math.hypot(me.vx, me.vy)
    // Where to drive (mx, my), the two triggers and the spot it aims at.
    let mx = 0
    let my = 0
    let fire = false
    let alt = false
    let spot: Pos
    if (st.auto) {
      // By itself: around the range, at the nearest target.
      const WAYS: Point[] = [[1120, 780], [1300, 560], [1000, 330], [760, 760], [960, 1130], [1360, 1120], [1600, 980]]
      const to = WAYS[me.way % WAYS.length]!
      if (Math.hypot(to[0] - me.x, to[1] - me.y) < 70) me.way++
      const a = Math.atan2(to[1] - me.y, to[0] - me.x)
      const rest = t % 9 > 6.6
      if (!rest) {
        mx = Math.cos(a)
        my = Math.sin(a)
      }
      const f = foes.filter(f => !f.gone && inWall(me.x, me.y, f.x, f.y) === 1).sort((p, q) => near(p, me) - near(q, me))[0]
      if (f) {
        me.look = me.look ?? { x: f.x, y: f.y }
        me.look.x += (f.x - me.look.x) * Math.min(1, dt * 5)
        me.look.y += (f.y - me.look.y) * Math.min(1, dt * 5)
      }
      spot = me.look ?? { x: me.x + 200, y: me.y }
      const reach = Math.max(me.main?.reach ?? 300, 240)
      fire = !!f && near(f, me) < reach + 60 && (['charge', 'salvo', 'twin'].includes(me.main?.way ?? '') ? t % 1.7 < 1.35 : t % 3 < 2.3)
      alt = !!f && near(f, me) < 420 && t % 5 > 3.6
      if (f && t % 7 > 6.9 && near(f, me) < 420) signature(spot)
    } else {
      if (keys.has('w') || keys.has('arrowup')) my--
      if (keys.has('s') || keys.has('arrowdown')) my++
      if (keys.has('a') || keys.has('arrowleft')) mx--
      if (keys.has('d') || keys.has('arrowright')) mx++
      spot = under()
      fire = mouse.l
      alt = mouse.r
      // A finger drives to where it presses, when that is far.
      if (mouse.touch && mouse.l) {
        const q = Math.hypot(spot.x - me.x, spot.y - me.y)
        if (q > 130) {
          mx = (spot.x - me.x) / q
          my = (spot.y - me.y) / q
        }
      }
    }
    aimed = spot
    const n = Math.hypot(mx, my) || 1
    mx /= n
    my /= n
    const always = u.base === 'jet' || u.twist === 'never-stops'
    if (always && !mx && !my) {
      mx = Math.cos(me.a)
      my = Math.sin(me.a)
    }

    // Driving.
    const want = mx || my
    const slow = me.rooted > 0 && st.meta.signature === 'mode-change' ? 0 : 1
    const rate = TURN_RATE[u.base]
    if (me.dash > 0) {
      me.dash -= dt
      me.vx = Math.cos(me.dashA ?? 0) * 900
      me.vy = Math.sin(me.dashA ?? 0) * 900
      puff(me.x, me.y, '#ffffff', 2, 60, 5)
    } else if (rate !== undefined && !me.slide) {
      // It turns the body first and drives where the body points.
      const to = Math.atan2(my, mx)
      const old = me.a
      if (want) me.a = turn(me.a, to, dt * me.nimble * rate * (u.base === 'wheels' ? Math.min(1, .35 + Math.hypot(me.vx, me.vy) / v) : 1))
      me.steer = turn(me.steer, want ? Math.max(-.6, Math.min(.6, ang(to - me.a))) : 0, dt * 4)
      const push = want ? v * slow * Math.max(.15, Math.cos(ang(to - me.a))) : 0
      const k = Math.min(1, dt * 4)
      me.vx += (Math.cos(me.a) * push - me.vx) * k
      me.vy += (Math.sin(me.a) * push - me.vy) * k
      me.turning = ang(me.a - old) / dt
    } else {
      const k = Math.min(1, dt * me.grip * (GRIP[u.base] ?? 4))
      me.vx += (mx * v * slow - me.vx) * k
      me.vy += (my * v * slow - me.vy) * k
      if (want) me.a = turn(me.a, Math.atan2(my, mx), dt * 4)
    }
    // Walls stop what does not fly.
    const fly = u.cls === 'aircraft' || u.base === 'rotor' || u.base === 'jetpack'
    const r = 30 * s
    const nx = me.x + me.vx * dt
    const ny = me.y + me.vy * dt
    if (fly ? nx > r && nx < W - r : !wall(nx, me.y, r)) me.x = nx
    else {
      me.vx *= -.3
      if (st.auto) me.way++
    }
    if (fly ? ny > r && ny < H - r : !wall(me.x, ny, r)) me.y = ny
    else {
      me.vy *= -.3
      if (st.auto) me.way++
    }
    me.roll += Math.hypot(me.vx, me.vy) * dt / s
    // What stands around: a machine drives over it, a soldier walks around it.
    for (const p of props) {
      p.age += dt
      if (p.down) {
        p.down = Math.max(0, p.down - dt)
        if (p.down) continue
        // It comes back when nobody is near.
        if (near(p, me) < 140) p.down = 1
        else Object.assign(p, PROP[p.kind], { age: 0 })
        continue
      }
      const d = near(p, me)
      if (fly || d > p.r + r) continue
      if (u.cls !== 'infantry') {
        if (Math.hypot(me.vx, me.vy) > 25) knock(p, 999, me)
      } else if (d) {
        me.x += (me.x - p.x) / d * (p.r + r - d)
        me.y += (me.y - p.y) / d * (p.r + r - d)
      }
    }

    // Aiming.
    const to = Math.atan2(spot.y - me.y, spot.x - me.x)
    const traverse = TRAVERSE[st.meta.main ?? ''] ?? 7
    me.aim = turn(me.aim, u.plan === 'casemate' ? me.a + Math.max(-.35, Math.min(.35, ang(to - me.a))) : u.base === 'jet' ? me.a : to, dt * traverse)
    me.recoil = Math.max(0, me.recoil - dt * 7)
    me.recoil2 = Math.max(0, (me.recoil2 ?? 0) - dt * 7)
    for (const k of ['q', 'hide', 'safe', 'rooted'] as const) me[k] = Math.max(0, me[k] - dt)
    // Where the shots leave: as drawn in the last picture, turned to where the gun points now.
    const mouth = (which: Mouth, far: number) => {
      const q = me.mouths?.[which] ?? { x: far * s, y: 0 }
      const c = Math.cos(me.aim)
      const n = Math.sin(me.aim)
      return { x: me.x + q.x * c - q.y * n, y: me.y + q.x * n + q.y * c }
    }
    me.muzzle = mouth('main', 78)

    // The gear, then the guns, which it can make stronger.
    const now = Math.hypot(me.vx, me.vy)
    me.still = now < 14 ? me.still + dt : 0
    me.speed = now / v
    me.pull = (now - before) / dt / 120
    me.quiet = (me.quiet ?? 0) + dt
    me.power = me.boost = me.nimble = me.grip = 1
    me.brace = false
    const world: World = {
      foes, zones, mines, fx, near, hurt, ring, spot,
      scale: s,
      radius: r,
      length: 62 * s,
      width: 40 * s,
      flying: fly,
      firing: fire,
      paint: PAINT[u.side],
      say: text => fx.push({ k: 'text', x: me.x, y: me.y - 74, text, life: 1.1, full: 1.1, c: '#fff' }),
    }
    for (const f of me.works) f(world, me, dt)
    if (st.meta.action === 'steady-breath' && me.still > 1) me.power *= 2
    // Where it was, and where it stopped.
    me.path.push({ x: me.x, y: me.y, a: me.a, aim: me.aim, roll: me.roll, t })
    while (me.path.length && me.path[0]!.t < t - 3) me.path.shift()
    if (me.still > .6 && !me.parked) {
      me.parked = true
      me.parks.push({ ...me.path.at(-1)! })
      if (me.parks.length > 3) me.parks.shift()
    } else if (!me.still) me.parked = false
    for (const q of later) {
      if (q.at <= t) {
        q.f()
        q.done = true
      }
    }
    later = later.filter(q => !q.done)
    for (const q of mines) {
      q.age += dt
      const f = q.age > .5 && foes.find(f => !f.gone && !f.air && near(f, q) < f.r + 16)
      if (f || q.age > 16) {
        q.done = true
        if (f) boom(q.x, q.y, 70, 45, 'explosives')
      }
    }
    mines = mines.filter(q => !q.done)
    if (me.main) use(me.main, me.muzzle, me.aim, fire, spot, dt)
    if (me.second) use(me.second, mouth('second', 44), me.aim, alt || (!me.main && fire), spot, dt, .7)
    for (const q of me.guns) own(q, dt, fire, spot)
    if (me.pets) {
      me.pets = me.pets.filter(p => (p.life -= dt) > 0)
      for (const p of me.pets) {
        const a = t * 2 + p.i * 2.1
        const placed = Object.assign(p, { x: me.x + Math.cos(a) * 95, y: me.y + Math.sin(a) * 95 })
        if ((placed.cd -= dt) < 0) {
          const f = foes.filter(f => !f.gone).sort((a, b) => near(a, placed) - near(b, placed))[0]
          if (f && near(f, placed) < 330) {
            placed.cd = .3
            shot({ fam: 'machine-gun', reach: 400 }, placed.x, placed.y, Math.atan2(f.y - placed.y, f.x - placed.x), { dmg: 5, r: 3 })
          }
        }
      }
    }
    if (me.rooted > 0 && st.meta.signature === 'support') me.safe = Math.max(me.safe, .1)

    // The shots in the air.
    for (const q of shots) {
      if (q.wait !== undefined && q.wait > 0) {
        q.wait -= dt
        continue
      }
      if (q.lob) {
        q.k += dt / q.time
        const k = Math.max(0, q.k)
        q.x = q.x0 + (q.tx - q.x0) * k
        q.y = q.y0 + (q.ty - q.y0) * k
        q.up = Math.sin(Math.min(1, k) * Math.PI) * 90
        if (q.k >= 1) {
          q.dead = true
          boom(q.tx, q.ty, q.boom, q.dmg, q.fam)
          const f = foes.find(f => !f.gone && near(f, { x: q.tx, y: q.ty }) < q.boom + f.r)
          if (f) landed(f, q.w)
        }
        continue
      }
      if (q.guided) {
        const aim = q.to ?? spot
        q.a = turn(q.a, Math.atan2(aim.y - q.y, aim.x - q.x), dt * 5.4)
        q.v = Math.min(560, q.v + 260 * dt)
      }
      const x = q.x + Math.cos(q.a) * q.v * dt
      const y = q.y + Math.sin(q.a) * q.v * dt
      q.left -= q.v * dt
      if (wall(x, y)) {
        if (q.hop-- > 0) {
          if (wall(x, q.y)) q.a = Math.PI - q.a
          else q.a = -q.a
          puff(q.x, q.y, q.c, 3, 80, 3)
        } else {
          q.dead = true
          if (q.boom) boom(q.x, q.y, q.boom, q.dmg * .5, q.fam)
          else {
            flatly(() => puff(q.x, q.y, q.soft ? q.c : '#e5e7ea', q.soft ? 1 : 4, 90, 3))
            struck(q)
          }
        }
      } else {
        q.x = x
        q.y = y
      }
      if (!view && q.trail && Math.random() < .7) fx.push({ k: 'dot', x: q.x, y: q.y, vx: 0, vy: 0, life: .25, full: .25, c: q.c, s: q.r * .6 })
      if (!q.dead) {
        for (const f of foes) {
          if (!f.gone && !q.seen.has(f) && near(f, q) < f.r + q.r) {
            q.seen.add(f)
            hurt(f, q.dmg, q.fam, me)
            landed(f, q.w)
            if (q.boom) boom(q.x, q.y, q.boom, q.dmg * .4, q.fam)
            else if (!q.soft) {
              flatly(() => puff(q.x, q.y, q.c, 4, 110, 3))
              struck(q, f)
            }
            if (q.split) {
              for (let i = -2; i < 3; i++) shots.push({ ...q, split: false, hop: 0, a: q.a + i * .32, r: 3, dmg: 6, left: 170, seen: new Set([f]) })
            }
            if (!q.pierce && !q.soft) {
              q.dead = true
              break
            }
          }
        }
      }
      if (!q.dead && !q.soft) {
        const p = props.find(p => !p.down && p.kind !== 'tree' && near(p, q) < p.r + q.r)
        if (p) {
          knock(p, q.dmg, q)
          if (q.boom) boom(q.x, q.y, q.boom, q.dmg * .5, q.fam)
          else struck(q)
          if (!q.pierce) q.dead = true
        }
      }
      if (q.zone && q.left < 60 && !q.dead) {
        zones.push({ x: q.x, y: q.y, r: 34, life: 2.6, c: q.c, burn: true })
        q.dead = true
      }
      if (q.left < 0) {
        q.dead = true
        if (q.boom) boom(q.x, q.y, q.boom, q.dmg * .5, q.fam)
      }
    }
    shots = shots.filter(q => !q.dead).slice(-420)
    zones = zones.filter(z => (z.life -= dt) > 0).slice(-40)
    for (const z of zones) {
      for (const f of foes) {
        if (!f.gone && !f.air && near(f, z) < z.r + f.r * .5) {
          hurt(f, 14 * dt, null, null)
          f.slow = .3
        }
      }
    }
    for (const e of fx) {
      e.life -= dt
      if (e.k === 'dot') {
        e.x += e.vx * dt
        e.y += e.vy * dt
      }
    }
    fx = fx.filter(e => e.life > 0)

    // The targets.
    for (const f of foes) {
      if (f.gone) {
        if ((f.gone -= dt) <= 0) {
          // It comes back somewhere away from the unit.
          Object.assign(f, foe(f.kind, 0, 0))
          for (let i = 0; i < 30 && (wall(f.x, f.y, 60) || near(f, me) < 330); i++) {
            const a = rnd(0, TAU)
            const q = rnd(380, 680)
            f.x = me.x + Math.cos(a) * q
            f.y = me.y + Math.sin(a) * q
            f.used = false
          }
        }
        continue
      }
      for (const k of ['slow', 'held', 'burn', 'mark', 'hit'] as const) f[k] = Math.max(0, f[k] - dt)
      if (f.burn > 0) {
        hurt(f, 6 * dt, null, null)
        if (Math.random() < .3) {
          fx.push({ k: 'dot', x: f.x + rnd(-f.r, f.r) * .6, y: f.y + rnd(-f.r, f.r) * .6, vx: 0, vy: -40, life: .35, full: .35, c: f.flame ?? '#ff9a3a', s: 5 })
        }
      }
      f.vx *= 1 - Math.min(1, dt * 4)
      f.vy *= 1 - Math.min(1, dt * 4)
      if ((f.go -= dt) < 0) {
        f.go = rnd(1.5, 4)
        f.to = Math.random() < .3 ? null : rnd(0, TAU)
        // Too far out: back towards the middle.
        if (Math.hypot(f.x - 1120, f.y - 780) > 620) f.to = Math.atan2(780 - f.y, 1120 - f.x)
      }
      const v = f.held > 0 || f.to === null ? 0 : f.v * (f.slow > 0 ? .4 : 1)
      if (v) f.a = turn(f.a, f.to!, dt * 2.4)
      const x = f.x + (Math.cos(f.a) * v + f.vx) * dt
      const y = f.y + (Math.sin(f.a) * v + f.vy) * dt
      if (f.air ? x > 40 && x < W - 40 && y > 40 && y < H - 40 : !wall(x, y, f.r * .8)) {
        f.x = x
        f.y = y
      } else {
        f.to = f.a + Math.PI * rnd(.7, 1.3)
        f.vx = f.vy = 0
      }
      // The unit pushes what it bumps into, and a vehicle runs soldiers down.
      const d = near(f, me)
      if (!fly && !f.air && d < f.r + r) {
        const a = Math.atan2(f.y - me.y, f.x - me.x)
        f.vx += Math.cos(a) * 60
        f.vy += Math.sin(a) * 60
        if (f.kind === 'soldier' && Math.hypot(me.vx, me.vy) > 60 && u.cls === 'vehicle') hurt(f, 60 * dt, null, null)
      }
      f.roll += v * dt * 1.4
    }

    // The camera follows, and leans towards your cursor.
    const lead = st.auto ? 0 : .16
    const cx = me.x + (st.auto || !mouse.seen ? 0 : (mouse.x - midX()) / zoom * lead)
    const cy = me.y + (st.auto || !mouse.seen ? 0 : (mouse.y - h / 2) / zoom * lead)
    cam.x += (cx - cam.x) * Math.min(1, dt * 5)
    cam.y += (cy - cam.y) * Math.min(1, dt * 5)
    if (view) return
    cam.x = Math.max(midX() / zoom, Math.min(W - (w - midX()) / zoom, cam.x))
    cam.y = Math.max(h / 2 / zoom, Math.min(H - h / 2 / zoom, cam.y))
  }

  /** A crosshair at (x, y), for a canvas that is zoomed in so far. */
  const cross = (x: number, y: number, zoom: number) => {
    for (const c of ['#16181c', '#fff']) {
      g.strokeStyle = c
      g.lineWidth = (c === '#fff' ? 2.2 : 5) / zoom
      g.beginPath()
      g.arc(x, y, 12 / zoom, 0, TAU)
      g.moveTo(x - 18 / zoom, y)
      g.lineTo(x - 7 / zoom, y)
      g.moveTo(x + 7 / zoom, y)
      g.lineTo(x + 18 / zoom, y)
      g.stroke()
    }
  }
  /** What stays flat over the picture in 3D: health, words and the crosshair. */
  const signs = (view: RangeView, k: number) => {
    g.setTransform(k, 0, 0, k, 0, 0)
    g.clearRect(0, 0, w, h)
    for (const f of foes) {
      if (f.gone || (f.hp >= f.full && f.mark <= 0)) continue
      const p = view.over({ x: f.x, y: f.y - f.r * .8 }, f.kind === 'soldier' ? 26 : f.air ? 92 : 62)
      const q = Math.max(26, f.r * 1.7 * zoom)
      g.fillStyle = '#16181c'
      g.fillRect(p.x - q / 2 - 2, p.y - 2, q + 4, 9)
      g.fillStyle = f.mark > 0 ? '#ffd23f' : '#ef5a45'
      g.fillRect(p.x - q / 2, p.y, q * Math.max(0, f.hp / f.full), 5)
    }
    for (const e of fx) {
      if (e.k !== 'text') continue
      const p = view.over(e, 40)
      const q = e.life / e.full
      g.globalAlpha = Math.min(1, q * 2)
      g.font = '700 22px "Barlow Semi Condensed", "Arial Narrow", sans-serif'
      g.textAlign = 'center'
      g.lineWidth = 6
      g.lineJoin = 'round'
      g.strokeStyle = '#16181c'
      g.strokeText(e.text, p.x, p.y - (1 - q) * 14)
      g.fillStyle = e.c
      g.fillText(e.text, p.x, p.y - (1 - q) * 14)
      g.globalAlpha = 1
    }
    if (!st.auto && mouse.seen && !mouse.touch) cross(mouse.x, mouse.y, 1)
  }

  /** Draws the range as it is now. blind: only what the picture has to remember moves on. */
  function draw(blind = false) {
    const u = st.u
    if (!u || !w) return
    const k = canvas.width / w
    if (view) {
      view.draw({ u, me, foes, shots, fx, zones, mines, props, cam, spot: aimed, auto: posed?.low ?? st.auto, zoom, t, blind })
      return signs(view, k)
    }
    g.setTransform(k * zoom, 0, 0, k * zoom, k * (midX() - cam.x * zoom), k * (h / 2 - cam.y * zoom))
    g.drawImage(floor!, 0, 0)
    for (const z of zones) {
      g.globalAlpha = Math.min(.5, z.life * .4)
      g.fillStyle = z.c
      g.beginPath()
      g.arc(z.x, z.y, z.r * (1 + Math.sin(t * 6 + z.x) * .04), 0, TAU)
      g.fill()
      g.globalAlpha = 1
    }
    /** Draws f moved to (x, y) and turned by a. */
    const body = (x: number, y: number, a: number, f: () => void) => {
      g.save()
      g.translate(x, y)
      g.rotate(a)
      f()
      g.restore()
    }
    /** A target, or its wreck, with what is on it and its health. */
    const foeDraw = (f: Foe) => {
      if (f.gone) {
        g.globalAlpha = Math.min(1, f.gone) * .75
        g.fillStyle = '#25282d'
        g.beginPath()
        g.ellipse(f.x, f.y, f.r, f.r * .7, f.a, 0, TAU)
        g.fill()
        g.globalAlpha = 1
        return
      }
      body(f.x, f.y, f.a, () => drawUnit(g, f.u, { t, aim: Math.sin(t * .6 + f.r) * .5, roll: f.roll, moving: f.to !== null && f.held <= 0 }))
      if (f.held > 0 || f.hit > 0) {
        g.globalAlpha = f.held > 0 ? .42 : .5
        g.fillStyle = f.held > 0 ? '#dff6ff' : '#fff'
        g.beginPath()
        g.arc(f.x, f.y, f.r * 1.05, 0, TAU)
        g.fill()
        g.globalAlpha = 1
      }
      if (f.hp < f.full || f.mark > 0) {
        const q = f.r * 1.7
        g.fillStyle = '#16181c'
        g.fillRect(f.x - q / 2 - 2, f.y - f.r - 20, q + 4, 9)
        g.fillStyle = f.mark > 0 ? '#ffd23f' : '#ef5a45'
        g.fillRect(f.x - q / 2, f.y - f.r - 18, q * Math.max(0, f.hp / f.full), 5)
      }
    }
    for (const p of props) {
      if (p.down) continue
      g.fillStyle = p.kind === 'tree' ? '#4f7a4a' : p.kind === 'crate' ? '#b08a5a' : '#b5483a'
      g.strokeStyle = '#16181c'
      g.lineWidth = 2.4
      g.beginPath()
      if (p.kind === 'crate') g.rect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2)
      else g.arc(p.x, p.y, p.kind === 'tree' ? 22 : p.r, 0, TAU)
      g.fill()
      g.stroke()
    }
    foes.filter(f => !f.air).forEach(foeDraw)
    /** One effect, fading out. */
    const flash = (e: Effect) => {
      const q = e.life / e.full
      g.globalAlpha = q
      if (e.k === 'dot') {
        g.fillStyle = e.c
        g.beginPath()
        g.arc(e.x, e.y, e.s, 0, TAU)
        g.fill()
      }
      if (e.k === 'ring') {
        g.strokeStyle = e.c
        g.lineWidth = e.wide * q + 1
        g.beginPath()
        g.arc(e.x, e.y, e.r * (1 - q * .8), 0, TAU)
        g.stroke()
      }
      if (e.k === 'beam') {
        const pts: Point[] = [[e.x, e.y]]
        if (e.zig) {
          for (let i = 1; i < 6; i++) pts.push([e.x + (e.tx - e.x) * i / 6 + rnd(-11, 11), e.y + (e.ty - e.y) * i / 6 + rnd(-11, 11)])
        }
        pts.push([e.tx, e.ty])
        g.globalAlpha = 1
        for (const [c, ww] of [[e.c + '66', e.wide * 3], [e.c, e.wide], ['#fff', e.wide * .4]] as const) {
          g.strokeStyle = c
          g.lineWidth = ww
          g.lineCap = 'round'
          g.beginPath()
          pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y))
          g.stroke()
        }
      }
      if (e.k === 'flash') {
        body(e.x, e.y, e.a, () => {
          g.fillStyle = e.c
          g.beginPath()
          g.moveTo(e.s * 1.8, 0)
          g.lineTo(0, -e.s * .6)
          g.lineTo(-e.s * .3, 0)
          g.lineTo(0, e.s * .6)
          g.fill()
        })
      }
      if (e.k === 'swing') {
        g.fillStyle = '#ffffffaa'
        g.beginPath()
        g.arc(e.x, e.y, e.r, e.a - 1.2, e.a + 1.2 - 2 * q * .4)
        g.arc(e.x, e.y, e.r * .55, e.a + 1.2 - 2 * q * .4, e.a - 1.2, true)
        g.fill()
      }
      if (e.k === 'text') {
        g.globalAlpha = Math.min(1, q * 2)
        g.font = '700 20px "Barlow Semi Condensed", "Arial Narrow", sans-serif'
        g.textAlign = 'center'
        g.lineWidth = 5
        g.strokeStyle = '#16181c'
        g.strokeText(e.text, e.x, e.y - (1 - q) * 14)
        g.fillStyle = e.c
        g.fillText(e.text, e.x, e.y - (1 - q) * 14)
      }
      g.globalAlpha = 1
    }
    // What lies on the ground: the road, the cable and the mines.
    if (u.twist === 'leaves-a-road' && me.path.length > 2) {
      for (const [c, ww] of [[PAINT[u.side].trim, 74], ['#ffffff', 60]] as const) {
        g.globalAlpha = .28
        g.strokeStyle = c
        g.lineWidth = ww * scaleOf(u)
        g.lineCap = 'butt'
        g.lineJoin = 'round'
        g.beginPath()
        me.path.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))
        g.stroke()
        g.globalAlpha = 1
      }
    }
    if (me.wire.length) {
      g.strokeStyle = '#16181c'
      g.lineWidth = 2.4
      g.beginPath()
      me.wire.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))
      g.stroke()
      for (const p of me.wire) {
        g.fillStyle = '#d9b27a'
        g.beginPath()
        g.arc(p.x, p.y, 3.4, 0, TAU)
        g.fill()
        g.stroke()
      }
    }
    for (const q of mines) {
      g.fillStyle = '#59623f'
      g.strokeStyle = '#16181c'
      g.lineWidth = 2.4
      g.beginPath()
      g.arc(q.x, q.y, 9, 0, TAU)
      g.fill()
      g.stroke()
      // Its light blinks.
      g.fillStyle = Math.sin(t * 8 + q.x) > 0 ? '#ff5a3c' : '#5a1f16'
      g.beginPath()
      g.arc(q.x, q.y, 3.6, 0, TAU)
      g.fill()
    }
    fx.filter(e => e.k === 'ring').forEach(flash)
    // The shadow twin, three seconds behind, or the paper copies where it stopped.
    const copies: Trace[] = u.twist === 'shadow-twin' ? me.path.slice(0, 1) : u.twist === 'paper-army' ? me.parks : []
    for (const q of copies) {
      g.globalAlpha = u.twist === 'paper-army' ? .7 : .5
      body(q.x, q.y, q.a, () => drawUnit(g, u, { t, aim: ang(q.aim - q.a), roll: q.roll, moving: u.twist === 'shadow-twin', live: true, ghost: true }))
      g.globalAlpha = 1
    }
    // The unit.
    g.globalAlpha = me.hide > 0 ? .42 : 1
    /** Keeps where a barrel ended, turned back into the gun's own frame. */
    const muzzle = (which: Mouth, q: DOMPoint) => {
      const x = (q.x / k - midX()) / zoom + cam.x - me.x
      const y = (q.y / k - h / 2) / zoom + cam.y - me.y
      const c = Math.cos(me.aim)
      const n = Math.sin(me.aim)
      ;(me.mouths ??= {})[which] = { x: x * c + y * n, y: y * c - x * n }
    }
    const aims = Object.fromEntries(me.guns.map(q => [q.p.at, q.show]))
    body(me.x, me.y, me.a, () => drawUnit(g, u, {
      t, aim: ang(me.aim - me.a), roll: me.roll, recoil: me.recoil, moving: Math.hypot(me.vx, me.vy) > 14, steer: me.steer, only: st.only, aims, muzzle,
      live: true, heat: me.heat, plates: me.plates,
    }))
    g.globalAlpha = 1
    if (me.safe > 0) {
      g.globalAlpha = .28
      g.fillStyle = PAINT[u.side].glow
      g.beginPath()
      g.arc(me.x, me.y, 88 * scaleOf(u), 0, TAU)
      g.fill()
      g.globalAlpha = 1
    }
    // What flies: the drones, the flying targets, the shots and the effects.
    for (const p of me.pets ?? []) {
      // A pet just called has no place yet; the canvas ignores such a move.
      body(p.x!, p.y!, t * 2 + p.i * 2.1 + 1.6, () => {
        drawUnit(g, { side: u.side, cls: 'drone', plan: 'micro-bot', base: 'rotor', size: 'tiny', main: 'mg', parts: [] }, { t })
      })
    }
    foes.filter(f => f.air).forEach(foeDraw)
    for (const q of shots) {
      if ((q.wait !== undefined && q.wait > 0) || (q.lob && q.k < 0)) continue
      if (q.lob) {
        // Its shadow on the ground, and the shell above it.
        const up = q.up!
        g.fillStyle = '#0003'
        g.beginPath()
        g.arc(q.x, q.y, q.r, 0, TAU)
        g.fill()
        g.fillStyle = q.c
        g.strokeStyle = '#16181c'
        g.lineWidth = 2
        g.beginPath()
        g.arc(q.x, q.y - up, q.r * (1 + up / 150), 0, TAU)
        g.fill()
        g.stroke()
        continue
      }
      if (q.soft) {
        g.globalAlpha = .55
        g.fillStyle = q.c
        g.beginPath()
        g.arc(q.x, q.y, q.r, 0, TAU)
        g.fill()
        g.globalAlpha = 1
        continue
      }
      const n = Math.max(9, q.r * 3)
      g.lineCap = 'round'
      for (const [c, ww] of [['#16181c', q.r * 1.5 + 3], [q.c, q.r * 1.5]] as const) {
        g.strokeStyle = c
        g.lineWidth = ww
        g.beginPath()
        g.moveTo(q.x - Math.cos(q.a) * n, q.y - Math.sin(q.a) * n)
        g.lineTo(q.x, q.y)
        g.stroke()
      }
    }
    fx.filter(e => e.k !== 'ring').forEach(flash)
    // The crosshair.
    if (!st.auto && mouse.seen && !mouse.touch) {
      cross(cam.x + (mouse.x - midX()) / zoom, cam.y + (mouse.y - h / 2) / zoom, zoom)
    }
  }

  /** One frame. Nothing moves while the range or the page is out of sight. */
  function tick(now: number) {
    if (!st.on) return
    // The time of a frame can lie before the moment that the range was started.
    const dt = Math.max(.001, Math.min(.04, (now - last) / 1000))
    last = now
    if (visible && !document.hidden) {
      step(dt)
      draw()
    }
    raf = requestAnimationFrame(tick)
  }

  // ---- your hands

  /** Keeps where the pointer is on the canvas. */
  const place = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect()
    mouse.x = e.clientX - b.left
    mouse.y = e.clientY - b.top
    mouse.seen = true
    mouse.touch = e.pointerType === 'touch'
  }

  /** It drives itself (auto), or you drive it. */
  const mode = (auto: boolean) => {
    st.auto = auto
    keys.clear()
    mouse.l = mouse.r = false
    canvas.style.touchAction = auto ? '' : 'none'
    canvas.style.cursor = auto ? '' : 'none'
    if (!auto) canvas.focus({ preventScroll: true })
    start()
    st.onmode?.(auto)
  }

  canvas.addEventListener('pointermove', place)
  canvas.addEventListener('pointerdown', e => {
    place(e)
    // A click takes over; a touch does not, so that the page can still scroll.
    if (st.auto) {
      if (e.pointerType === 'touch') return
      mode(false)
    }
    canvas.focus({ preventScroll: true })
    canvas.setPointerCapture(e.pointerId)
    if (e.button === 2) mouse.r = true
    else mouse.l = true
    e.preventDefault()
  })
  canvas.addEventListener('pointerup', e => {
    if (e.button === 2) mouse.r = false
    else mouse.l = false
  })
  canvas.addEventListener('pointercancel', () => {
    mouse.l = mouse.r = false
  })
  canvas.addEventListener('contextmenu', e => e.preventDefault())
  canvas.addEventListener('keydown', e => {
    const k = e.key.toLowerCase()
    if (k === 'escape') return mode(true)
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'q', ' '].includes(k) && !e.ctrlKey && !e.metaKey) {
      if (st.auto) mode(false)
      e.preventDefault()
      keys.add(k)
      if (k === 'q' || k === ' ') signature(under())
    }
  })
  canvas.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()))
  canvas.addEventListener('blur', () => {
    keys.clear()
    mouse.l = mouse.r = false
  })
  new ResizeObserver(() => {
    resize()
    draw()
  }).observe(canvas)
  new IntersectionObserver(([e]) => {
    visible = e!.isIntersecting
  }).observe(canvas)

  return {
    set,
    mode,
    /** How many CSS pixels on the left are covered by the page. */
    set left(x: number) {
      left = x
      resize()
      if (me) cam.x = me.x
    },
    /** Uses the signature straight ahead. */
    sig: () => signature({ x: me.x + Math.cos(me.aim) * 200, y: me.y + Math.sin(me.aim) * 200 }),
    get auto() {
      return st.auto
    },
    /** The place to light up. */
    set only(x: string | null) {
      st.only = x
      if (!st.on) draw()
    },
    /** Told when driving changes hands. */
    set onmode(f: (auto: boolean) => void) {
      st.onmode = f
    },
    stop,
    /** For a still picture (field.html): the unit stands at (x, y), turned by a, and aims at a target `far` ahead. trigger: it fires. */
    pose: (o: { x: number; y: number; a: number; far: number; still: boolean; low: boolean }) => {
      const c = Math.cos(o.a)
      const n = Math.sin(o.a)
      const spot = (d: number, off: number) => [o.x + c * d - n * off, o.y + n * d + c * off] as const
      Object.assign(me, { x: o.x, y: o.y, a: o.a, aim: o.a })
      foes = o.still ? [] : [foe('tank', ...spot(o.far, 0)), foe('soldier', ...spot(o.far - 70, 34)), foe('soldier', ...spot(o.far - 40, -62)), foe('drone', ...spot(o.far * .7, -150))]
      for (const f of foes) Object.assign(f, { v: 0, to: null, go: 1e6, a: o.a + 2.6 })
      const [x, y] = spot(o.far, 0)
      posed = { x, y, low: o.low }
      st.auto = false
      mouse = { x: 0, y: 0, l: false, r: false, seen: false }
      cam = { x: o.x + c * o.far * .4, y: o.y + n * o.far * .4 }
    },
    trigger: (on: boolean) => { mouse.l = mouse.r = on },
    /** For tests: what is on the range. */
    state: () => ({ me, foes, shots: shots.length, t }),
    /** For tests: moves on by n frames of a 60th of a second, then draws. */
    step: (n: number, dt = 1 / 60, look = true) => {
      for (let i = 0; i < n; i++) step(dt)
      if (posed) cam = { x: me.x + (posed.x - me.x) * .4, y: me.y + (posed.y - me.y) * .4 }
      draw(!look)
    },
  }
}
