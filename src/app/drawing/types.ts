// The shapes the drawing (draw.ts), the gear (gear.ts) and the test range (range.ts) pass to each other.
import type { BuiltPart } from '../../core/workshop.ts'

/** Whose colours and shapes a unit has. 'dummy' is the range's targets: their own colours, the soviet shapes. */
export type Side = 'soviet' | 'allied' | 'dummy' | 'empire'
/** A side that has hull and turret shapes of its own. */
export type Flavour = Exclude<Side, 'dummy'>
/** The colours of one side. */
export interface Paint { base: string; dark: string; light: string; trim: string; glow: string }

/** A corner of a shape, as [x, y]. */
export type Point = [number, number]
/** A place on the range or on a unit. */
export interface Pos { x: number; y: number }

/** One part as the drawing and the range read it. */
export interface DrawnPart {
  /** The place: "twist" or a slot. */
  at: string
  kind: BuiltPart['kind']
  id: string
  /** The name of its picture. */
  draw: string
  family?: string | undefined
  /** For a gun: the picture of its barrel. */
  barrel?: string | undefined
  /** For a gun: the player fires it, with the fire button. */
  hand?: boolean
}

/** A unit as drawUnit and the range take it: from unitOf, or made by hand. */
export interface DrawnUnit {
  side: Side
  /** For a unit without a side: whose shapes it borrows. */
  shape?: Flavour
  cls: string
  /** The body plan. */
  plan: string
  /** What it moves on. */
  base: string
  size: string
  speed?: string
  /** The barrel of the main gun; null: none. */
  main: string | null
  second?: string | null
  /** The id of its rule-breaker. */
  twist?: string | null
  parts: DrawnPart[]
  /** The id of a researched unit: the 3D kit may have a model of its own for it (kit/units). */
  model?: string
  /** Whose colours and marks a real thing wears: us, uk, ca, su, de, dak (the desert), it or fr. Only a real thing has it, and it is never shown without its own model. */
  army?: string
}

/** Where an extra gun points on the body: one angle, or a pair for a gun on each side. */
export type Aim = number | [number, number]
/** The two weapons whose shots leave a barrel the drawing knows. */
export type Mouth = 'main' | 'second'

/** How one picture of a unit differs from the unit at rest. */
export interface DrawOptions {
  /** Seconds, for what moves by itself. */
  t?: number
  /** The main gun's angle on the body. */
  aim?: number
  /** How far it has driven, for treads, wheels and legs. */
  roll?: number
  moving?: boolean
  /** 1 right after a shot, down to 0. */
  recoil?: number
  /** The angle of the front wheels. */
  steer?: number
  /** A place to light up. */
  only?: string | null
  /** A place to draw in full colour (drawPart). */
  pick?: string | null
  /** A faint copy of the unit, which has no copies of its own. */
  ghost?: boolean
  /** Drawn on the range, which shows some rule-breakers itself. */
  live?: boolean
  /** How full the heat glow is. */
  heat?: number
  /** How many plates are bolted on. */
  plates?: number
  /** The extra guns' angles, by place. */
  aims?: Partial<Record<string, Aim>>
  /** Told where each barrel ends, in canvas pixels. */
  muzzle?: ((which: Mouth, point: DOMPoint) => void) | null
}

/** What the range needs of a card and its build, besides the drawn unit. */
export interface RangeInfo {
  /** The main weapon's family. */
  main?: string | undefined
  /** The second weapon's family. */
  second?: string | undefined
  /** How the main weapon fires. */
  fire?: string | undefined
  /** The id of the way to fire. */
  action?: string | undefined
  reach?: string | null | undefined
  reach2?: string | null | undefined
  /** The category of the signature ability. */
  signature?: string | undefined
  signatureName: string
  /** By how many per cent the parts slow the unit. */
  slower?: number | undefined
}

/** A weapon as far as a shot needs it. */
export interface ShotSource { fam: string; reach: number }

/** A weapon on the range, with what it counts between shots. */
export interface Weapon extends ShotSource {
  /** How it fires: 'single', 'stream', 'burst' and so on. */
  way: string
  /** Seconds until it can fire again. */
  cd: number
  /** How far a stream has spun up, 0 to 1. */
  ramp: number
  /** How full a charged shot is, 0 to 1. */
  charge: number
  /** Shots left in a clip. */
  mag: number
  /** Shots loaded in a salvo. */
  load: number
  /** Seconds the trigger has counted towards a double shot or the next load. */
  held: number
  /** Which barrel of a pair is next. */
  step: number
  /** Seconds a beam has been on its target since it last counted as a hit. */
  tick?: number
}

/** An extra gun on the range. */
export interface GunOnRange {
  p: DrawnPart
  a: Weapon
  /** Where it points. */
  ang: number
  /** Where the two guns of a pair on the sides point. */
  two: [number, number]
  cd: number
  /** Above 0 while it goes along with the main gun. */
  fire?: number
  /** Seconds the fire button has been held. */
  long?: number
  /** The body's angle a frame ago (belly gun). */
  was?: number
  /** How fast the body turns, smoothed (belly gun). */
  spin?: number
  /** The angle it was last drawn at. */
  show?: Aim
}

/** A small drone that circles the unit for a while. It has no place until its first step. */
export interface Pet extends Partial<Pos> {
  /** Its place in the circle. */
  i: number
  life: number
  cd: number
}

/** Where the unit was at one moment (for its road, its shadow twin and its paper copies). */
export interface Trace extends Pos { a: number; aim: number; roll: number; t: number }

/** The unit on the range. */
export interface RangeUnit extends Pos {
  /** The body's angle. */
  a: number
  /** The main gun's angle, on the range (not on the body). */
  aim: number
  vx: number
  vy: number
  roll: number
  /** 1 right after a shot, down to 0; recoil2: of the second gun. */
  recoil: number
  recoil2?: number
  steer: number
  /** The next point of the round it drives by itself. */
  way: number
  /** Seconds left of a dash, and where it goes. */
  dash: number
  dashA?: number
  /** Seconds left of being hidden, safe or rooted, and until the signature is ready. */
  hide: number
  safe: number
  rooted: number
  q: number
  /** Hits and shots of the main weapon. */
  hits: number
  shots: number
  /** Seconds it has stood still. */
  still: number
  /** Its speed now, as a share of its own. */
  speed: number
  /** How hard it speeds up. */
  pull: number
  /** What the gear changes, set again every frame: shot strength, speed, turning and grip. */
  power: number
  boost: number
  nimble: number
  grip: number
  /** Held steady: a shot does not push it back. */
  brace?: boolean
  /** Moves sideways as well as forwards. */
  slide?: boolean
  /** Seconds of quiet since the last shot. */
  quiet?: number
  plates: number
  /** Timers of the gear, by name. */
  clock: Record<string, number>
  /** The cable laid behind it. */
  wire: Pos[]
  /** Where it was in the last three seconds. */
  path: Trace[]
  /** The last places it stopped at. */
  parks: Trace[]
  parked?: boolean
  /** Where the main gun's shots leave. */
  muzzle: Pos
  /** Where the barrels ended in the last picture, in the gun's own frame. */
  mouths?: Partial<Record<Mouth, Pos>>
  /** What its gear and rule-breaker do, once a frame. */
  works: GearAction[]
  main: Weapon | null
  second: Weapon | null
  guns: GunOnRange[]
  /** The last enemy the main weapon hit. */
  target?: Foe
  /** The time until which it does not swap places again. */
  swap?: number
  /** Where it looks when it drives by itself. */
  look?: Pos
  pets?: Pet[]
  /** How far it has run up to a ram, 0 to 1. */
  run?: number
  /** How fast it turns, on tracks, wheels and wings. */
  turning?: number
  /** How hot it is, 0 to 1. */
  heat?: number
  /** The last stomp's number. */
  step?: number
  /** Above 0 while the boost after a stop is left. */
  ready?: number
}

export type FoeKind = 'soldier' | 'truck' | 'tank' | 'drone'

/** A target on the range. */
export interface Foe extends Pos {
  kind: FoeKind
  hp: number
  full: number
  /** Its size, as a radius. */
  r: number
  /** Its own speed. */
  v: number
  air?: boolean
  u: DrawnUnit
  a: number
  /** Seconds until it picks another direction. */
  go: number
  /** The direction it walks to; null: it waits. Not set before its first step. */
  to?: number | null
  /** The push it still has from hits. */
  vx: number
  vy: number
  /** Seconds left of each effect. */
  slow: number
  held: number
  burn: number
  mark: number
  hit: number
  roll: number
  /** Above 0: it is down, for this many seconds more. */
  gone: number
  /** The colour of what burns on it. */
  flame?: string
  /** How much cold it has taken. */
  cold?: number
  /** Seconds until the cable can catch it again. */
  wired?: number
  /** Its wreck already gave a plate. */
  used?: boolean
}

interface ShotBase extends Pos {
  /** The weapon that fired it. */
  w: ShotSource
  dmg: number
  /** Its size, as a radius. */
  r: number
  c: string
  fam: string
  /** Seconds before it starts. */
  wait?: number
  dead?: boolean
}

/** A shot that flies straight, or steers when guided. */
export interface Bullet extends ShotBase {
  lob?: false
  a: number
  v: number
  /** How far it still flies. */
  left: number
  /** How often it can still bounce off a wall. */
  hop: number
  /** The enemies it has hit. */
  seen: Set<Foe>
  guided?: boolean
  /** What it steers to; none: the cursor. */
  to?: Pos | null
  trail?: boolean
  /** The radius of its blast; 0 or none: no blast. */
  boom?: number
  soft?: boolean
  /** Leaves a burning patch where it ends. */
  zone?: boolean
  pierce?: boolean
  /** Breaks into five when it hits. */
  split?: boolean
}

/** A shot that goes over walls in an arc and bursts where it lands. */
export interface Lob extends ShotBase {
  lob: true
  x0: number
  y0: number
  tx: number
  ty: number
  /** How far along it is, 0 to 1; below 0 it has not left yet. */
  k: number
  /** Seconds in the air. */
  time: number
  boom: number
  /** Its height now. */
  up?: number
}

export type Shot = Bullet | Lob

interface EffectBase extends Pos {
  /** Seconds left, and seconds it had. */
  life: number
  full: number
  c: string
}

/** Something that shows for a moment; k says what. */
export type Effect =
  | (EffectBase & { k: 'dot'; vx: number; vy: number; s: number })
  | (EffectBase & { k: 'ring'; r: number; wide: number })
  | (EffectBase & { k: 'beam'; tx: number; ty: number; wide: number; zig?: boolean; fam?: string; to?: Foe | null })
  | (EffectBase & { k: 'flash'; a: number; s: number; fam?: string })
  | (EffectBase & { k: 'swing'; a: number; r: number })
  | (EffectBase & { k: 'text'; text: string })
  // These four are for the range in 3D: something hits, bursts, breaks, or a wave goes out from the unit.
  | (EffectBase & { k: 'hit'; a: number; s: number; fam: string; high?: number })
  | (EffectBase & { k: 'blast'; r: number; fam: string })
  | (EffectBase & { k: 'smash'; a: number; what: Prop['kind'] })
  | (EffectBase & { k: 'wave'; r: number; fam: string })

/** A patch on the ground that hurts whoever stands in it. */
export interface Zone extends Pos { r: number; life: number; c: string; burn?: boolean }
/** A mine on the ground. */
export interface Mine extends Pos { age: number; done?: boolean }

/** Something that stands on the range and breaks: vehicles drive over it, and shots hit it. */
export interface Prop extends Pos {
  kind: 'crate' | 'barrel' | 'tree'
  r: number
  hp: number
  /** The way it stands, and after a blow the way it falls. */
  a: number
  /** Above 0: it is broken, for this many seconds more. */
  down: number
  /** Seconds since it last fell or came back. */
  age: number
}

/** The range as it is now, for a picture of it. */
export interface RangeScene {
  u: DrawnUnit
  me: RangeUnit
  foes: Foe[]
  shots: Shot[]
  fx: Effect[]
  zones: Zone[]
  mines: Mine[]
  props: Prop[]
  /** The middle of the picture. */
  cam: Pos
  /** Where the unit aims. */
  spot: Pos
  /** It drives itself. */
  auto: boolean
  zoom: number
  t: number
  /** No picture this time: only what it has to remember, such as smoke, moves on. */
  blind?: boolean
}
/** Draws the range in its own way. Places on the canvas are in CSS pixels. */
export interface RangeView {
  /** Another unit on the range. size: how wide and high the range is; walls: as [x, y, width, height]. */
  set(u: DrawnUnit, size: Pos, walls: readonly (readonly [number, number, number, number])[]): void
  size(w: number, h: number, left: number): void
  draw(s: RangeScene): void
  /** The place on the ground under a point of the canvas. */
  under(x: number, y: number): Pos
  /** Where a place shows on the canvas, `high` above the ground (in steps of the range). */
  over(p: Pos, high: number): Pos
}

/** What the range gives the gear each frame. */
export interface World {
  foes: Foe[]
  zones: Zone[]
  mines: Mine[]
  fx: Effect[]
  near: (a: Pos, b: Pos) => number
  hurt: (f: Foe, dmg: number, fam?: string | null, from?: Pos | null) => void
  ring: (x: number, y: number, r: number, c: string, life?: number, wide?: number) => void
  /** Where the unit aims. */
  spot: Pos
  /** The unit's drawing scale, and its radius, half length and half width on the range. */
  scale: number
  radius: number
  length: number
  width: number
  flying: boolean
  firing: boolean
  paint: Paint
  /** Shows a word over the unit. */
  say: (text: string) => void
}

/** What one part of gear, or a rule-breaker, does in one frame. */
export type GearAction = (w: World, m: RangeUnit, dt: number) => void
