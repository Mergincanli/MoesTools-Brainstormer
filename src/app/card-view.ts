// A unit in words: what the screens show of it, and the same as Markdown for the design document. The words come from
// the card and the workshop. No real unit's name is in any of it: those are in realUnitsOf, for the layer that shows them.
import { summaryFor } from '../core/fit.ts'
import { hintsOf } from '../core/hints.ts'
import { realNameInLine } from '../core/names.ts'
import { partsOf, renderCard, type CardAbility, type CardWeapon } from '../core/render-card.ts'
import { placeName, placesOf, type BuiltPart, type Cost } from '../core/workshop.ts'
import type { Lock, Own, Unit } from './bench.ts'
import { COLUMNS, inColumn, unitFrom, type Board, type BoardCard, type Column } from './board.ts'
import { choicesOf, nameOf, priceOf, type AppData } from './data.ts'
import { unitOf } from './drawing/draw.ts'

export const COLUMN_NAMES: Record<Column, string> = { ideas: 'Ideas', promising: 'Promising', shortlist: 'Shortlist', rejected: 'Rejected' }

export const lower = (s: string): string => s.charAt(0).toLowerCase() + s.slice(1)
export const upper = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1)
const low = (app: AppData, list: string, id: string): string => app.words.label(list, id).toLowerCase()
const listOf = (app: AppData, list: string, ids: readonly string[]): string => ids.map(id => app.words.label(list, id)).join(', ')

/** A weapon in one line: its damage, its range, what it hits and what is special about it. */
export function weaponText(app: AppData, w: CardWeapon): string {
  const bits = [w.damage && `${app.words.label('damage-types', w.damage)} damage`, w.range && `${low(app, 'range-bands', w.range)} range`].filter(Boolean)
  return `${bits.join(', ')}. Hits ${w.can_target.map(t => low(app, 'target-types', t)).join(', ') || 'nothing'}.${w.traits.length ? ` ${listOf(app, 'weapon-traits', w.traits)}.` : ''}`
}
/** What a part costs when you buy the unit, and in speed. */
export const costText = (c: Cost): string => [c.price ? `+${c.price}% price` : '', c.speed ? `−${c.speed}% speed` : ''].filter(Boolean).join(', ') || 'Free'

/** The kind of an ability, whether it takes a key, and how long it takes to come back. */
const howText = (app: AppData, a: CardAbility, key: string | undefined): string =>
  [app.words.label('ability-kinds', a.kind), key ? '' : 'no key', a.cooldown ? `${low(app, 'cooldown-bands', a.cooldown)} cooldown` : ''].filter(Boolean).join(', ')
/** What an extra ability does: its variant's summary, when that fits the card and names no real thing. */
function abilityText(app: AppData, a: CardAbility, key: string | undefined): string {
  const own = app.gen.patterns.find(p => p.id === a.pattern)?.variants.find(v => v.id === a.variant)?.summary
  const s = own && summaryFor(app.index, own, key)
  return s && realNameInLine(app.index, s) === undefined ? s : `${howText(app, a, key)}.`
}

/** One thing on the unit. own: the card's own main gun, second gun or signature. big: a key or a sign instead of a drawing. */
export interface Tile {
  at: string; where: string; name: string; does: string
  more?: string; but?: string; big?: string; cost?: Cost
  lock?: Lock; own?: Own
  /** For the main gun: it has a way of firing that can be picked. */
  fires?: boolean
  part?: BuiltPart
}
export const partTile = (p: BuiltPart): Tile => ({ at: p.at, where: p.where, name: p.name, does: p.does, but: p.drawback, cost: p.cost, part: p })

/** Everything on the unit: the card's guns and abilities, then the workshop's parts. */
export function tilesOf(app: AppData, { card, build }: Unit): Tile[] {
  const p = partsOf(card), t = card.text, out: Tile[] = []
  const keyOf = (name: string): string | undefined => t.how_it_plays.controls.find(x => x.action === name)?.input
  const { primary, secondary } = p.armament, way = build.parts.find(x => x.at === 'action')
  if (primary) out.push({ at: 'action', where: 'Main gun', name: app.words.label('weapon-families', primary.family), does: way ? `${way.name}: ${lower(way.does)}` : '', more: weaponText(app, primary), ...(way ? { but: way.drawback } : {}), lock: 'primary', own: 'primary', fires: !!way })
  if (secondary) out.push({ at: 'secondary', where: 'Second gun', name: app.words.label('weapon-families', secondary.family), does: weaponText(app, secondary), lock: 'secondary', own: 'secondary' })
  const key = keyOf(t.signature.name)
  out.push({ at: 'signature', where: 'Signature', big: key ?? '★', name: t.signature.name, does: t.signature.effect, more: `${howText(app, p.signature, key)}.`, lock: 'signature', own: 'signature' })
  for (const a of p.abilities) {
    const name = app.words.pattern(a.pattern), k = keyOf(name)
    out.push({ at: `ability-${a.pattern}`, where: 'Ability', big: k ?? '★', name, does: abilityText(app, a, k), lock: 'abilities' })
  }
  return [...out, ...build.parts.filter(x => x.at !== 'action').map(partTile)]
}

/** The places with nothing on them, with their names for this class. */
export function emptyPlaces(app: AppData, { card, build }: Unit): { at: string; name: string }[] {
  const a = partsOf(card).armament, has = new Set(build.parts.map(p => p.at))
  const places = placesOf(app.shop, card).filter(at => at !== 'action' && !has.has(at) && !(at === 'inside2' && !has.has('inside')))
  return [
    ...(a.primary ? [] : [{ at: 'primary', name: 'Main gun' }]),
    ...(a.secondary ? [] : [{ at: 'secondary', name: 'Second gun' }]),
    ...places.map(at => ({ at, name: at === 'twist' ? 'A rule-breaker' : `${placeName(app.shop, card, at)}${at === 'inside2' ? ', second place' : ''}` })),
  ]
}

export const kindText = (app: AppData, { card, build }: Unit): string => { const p = partsOf(card); return `${app.words.label('faction-flavours', p.flavour)}, tier ${p.tier.slice(1)}, ${build.noun}` }
/** The parts on board in one line, or nothing. */
export function aboardText({ build }: Unit): string {
  const names = build.parts.filter(p => p.at !== 'action').map((p, i) => (i ? lower(p.name) : p.name))
  return names.length ? `Extra parts: ${names.join(', ')}.` : ''
}
const GAVE = { body: 'the body', weapon: 'the main gun', ability: 'an ability' } as const
/** What a remix is mixed from. It names real units, so it is for the screen and never for a copy or an export. */
export function mixText(app: AppData, { card }: Unit): string {
  const mix = card.inspiration.remix_parts ?? []
  return mix.length ? `Mixed from ${mix.map(m => `${nameOf(app, m.from)} (${m.gives.map(g => GAVE[g]).join(', ')})`).join(', ')}.` : ''
}
export const unitPrice = (app: AppData, { card, build }: Unit): string => priceOf(app, card.balance.cost_band, build.cost_steps)
/** The numbers beside the unit: each with what it counts. */
export function numbersOf(app: AppData, u: Unit): { value: string; of: string }[] {
  const { build: b } = u
  return [
    { value: String(b.guns), of: b.guns === 1 ? 'gun' : 'guns' },
    { value: `${b.power}/10`, of: 'power' },
    { value: unitPrice(app, u), of: 'price' },
    ...(b.cost.price ? [{ value: `+${b.cost.price}%`, of: 'on the price' }] : []),
    ...(b.cost.speed ? [{ value: `−${b.cost.speed}%`, of: 'speed' }] : []),
  ]
}
/** How much of something: `at` steps of `of`, and the word for it. */
export interface Gauge { name: string; at: number; of: number; word: string }
/** The three things to see at once: power, price and speed. */
export function gaugesOf(app: AppData, u: Unit): Gauge[] {
  const steps = (list: string): string[] => (app.gen.vocab[list]?.terms ?? []).map(x => x.label ?? x.id), price = unitPrice(app, u), { speed } = partsOf(u.card).mobility, word = app.words.label('speed-bands', speed), { build: b } = u
  const prices = steps('cost-bands'), speeds = steps('speed-bands')
  return [
    { name: 'Power', at: b.power, of: 10, word: `${b.power}` }, { name: 'Price', at: prices.indexOf(price) + 1, of: prices.length, word: price },
    { name: 'Speed', at: speeds.indexOf(word) + 1, of: speeds.length, word: b.cost.speed ? `${word}, −${b.cost.speed}%` : word },
  ]
}
/** What all the parts cost together, and what that does to the price. */
export function totalText(app: AppData, { card, build }: Unit): { cost: string; price: string } {
  const own = priceOf(app, card.balance.cost_band, 0), now = priceOf(app, card.balance.cost_band, build.cost_steps)
  const price = now !== own ? `That makes its price ${now.toLowerCase()} instead of ${own.toLowerCase()}.`
    : build.cost_steps ? 'Its price already was the highest there is.' : `Its price stays ${own.toLowerCase()}. It goes up from +${app.shop.rules.price_steps[0]}% on.`
  return { cost: `All parts together: ${lower(costText(build.cost))}.`, price }
}

/** The body in rows: what it is, more about it, and the lock that keeps it. */
export function bodyRows(app: AppData, { card }: Unit): { name: string; value: string; more: string[]; lock?: Lock }[] {
  const p = partsOf(card), w = app.words, seats = p.crew.passengers?.seats
  const capped = (list: string, ids: readonly string[]): string[] => (ids.length ? [listOf(app, list, ids)] : [])
  return [
    { name: 'Role', value: w.label('roles', p.roles.primary), more: p.roles.secondary.length ? [`Also ${listOf(app, 'roles', p.roles.secondary).toLowerCase()}`] : [], lock: 'roles' },
    { name: 'Moves', value: `${w.label('mobility', p.mobility.base)}, ${low(app, 'speed-bands', p.mobility.speed)}`, more: [[w.label('handling', p.mobility.handling), ...p.mobility.traits.map(x => w.label('mobility-traits', x))].join(', ')], lock: 'movement' },
    { name: 'Body', value: `${w.label('bodies', p.body.plan)}, ${low(app, 'sizes', p.body.size)}`, more: [`${w.label('nature', p.nature)}${p.body.count > 1 ? `, ${p.body.count} bodies` : ''}`], lock: 'body' },
    { name: 'Armour', value: w.label('armour-classes', p.armour.class), more: capped('armour-models', p.armour.models), lock: 'armour' },
    { name: 'Sensors', value: `${w.label('sight-bands', p.sensors.sight)} sight`, more: capped('sensor-traits', p.sensors.traits), lock: 'sensors' },
    { name: 'Crew', value: `${w.label('crew-models', p.crew.model)}${seats ? `, ${seats} passenger seat${seats === 1 ? '' : 's'}` : ''}`, more: p.crew.solo_fallback ? [`When alone: ${low(app, 'solo-fallback', p.crew.solo_fallback)}`] : [], lock: 'crew' },
    { name: 'On death', value: listOf(app, 'on-death', p.on_death), more: [], lock: 'death' },
    ...(p.resource ? [{ name: 'Resource', value: w.label('resources', p.resource), more: [] }] : []),
    ...p.armament.conditional.map(x => ({ name: `With ${w.link(x.when)}`, value: w.label('weapon-families', x.weapon.family), more: [weaponText(app, x.weapon)] })),
    ...(p.modes ?? []).map(m => ({ name: 'Second form', value: w.label('classes', m.class), more: [`${w.label('mobility', m.mobility.base)}, ${low(app, 'speed-bands', m.mobility.speed)} speed`, ...(m.armament?.[0] ? [`${w.label('weapon-families', m.armament[0].family)}. ${weaponText(app, m.armament[0])}`] : [])] })),
  ]
}

/** The real units behind a unit, by where they come from: the layer that shows on hover. Never part of a text. */
export function realUnitsOf(app: AppData, { card }: Unit): { title: string; units: string[] }[] {
  const { units, games } = app.names
  const own = card.inspiration.source_units.flatMap(id => units[id] ?? []), seen = new Set(own.map(u => u.name))
  const more = card.inspiration.patterns.flatMap(id => {
    const p = app.gen.patterns.find(x => x.id === id) as { name: string; other_examples?: Example[]; shooter_analogues?: Example[] } | undefined
    const ex = [...(p?.other_examples ?? []), ...(p?.shooter_analogues ?? [])].filter(e => e.unit && !seen.has(e.unit)).slice(0, 4)
    return p && ex.length ? [{ title: `${p.name} is also seen on`, units: ex.map(e => `${e.unit}, ${games[e.game ?? ''] ?? e.franchise ?? e.game ?? ''}`) }] : []
  })
  return [...(own.length ? [{ title: 'Researched units', units: own.map(u => `${u.name}, ${games[u.game] ?? u.game}`) }] : []), ...more]
}
interface Example { unit?: string; game?: string; franchise?: string }

/** The unit as Markdown: the workshop's part first, then the generator's card without what it was inspired by. */
export function unitText(app: AppData, unit: Unit, level = 1): string {
  const { card, build: b } = unit, h = '#'.repeat(level)
  const parts = tilesOf(app, unit).map(x => {
    const fires = x.part?.kind === 'gun' ? (x.part.hand ? ' (you fire it)' : ' (fires by itself)') : ''
    return `- ${x.where}: ${x.name}${fires}. ${x.does}${x.but ? ` In a fight: ${x.but}` : ''}${x.cost ? ` Costs: ${costText(x.cost)}.` : ''}`
  })
  const section = (title: string, lines: string[]): string[] => (lines.length ? [`${h}# ${title}`, '', ...lines, ''] : [])
  // renderCard ends with what the card was inspired by, which names real units by their ids.
  // It counts the price and the power without the parts, so those of the whole unit come first.
  const own = renderCard(card, app.gen, { level: level + 1 }).replace(/\n#+ Inspiration[\s\S]*$/, '\n').replace(/^#+ .*\n+/, '')
    .replace(/^Cost (.+?), power (\d+) of 10(.*)$/m, (_, cost: string, power: string, rest: string) => `Cost ${unitPrice(app, unit)}, power ${b.power} of 10${rest} Without its parts: cost ${cost}, power ${power}.`).trimEnd()
  return [
    `${h} ${card.text.name}`, '', b.pitch, '',
    ...section('What is on it', [...parts, '', `${totalText(app, unit).cost}`]),
    ...section('How it fits together', b.links.map(l => `- ${l.text}`)),
    ...section('One fight', b.fight.map((f, i) => `${i + 1}. ${f.text}`)),
    ...section('At the first rank, pick one', b.choice.map(x => `- ${x.name}. ${x.does} In a fight: ${x.drawback} Costs: ${costText(x.cost)}.`)),
    ...section('How to beat it', b.holes.map(x => `- ${x}`)),
    `${h}# The card`, '', own, '',
  ].join('\n')
}

/** The whole board as Markdown, column by column, with your stars, tags and notes. */
export function boardText(app: AppData, board: Board): string {
  const columns = COLUMNS.map(k => ({ k, cards: inColumn(board, k) })).filter(x => x.cards.length)
  return ['# Unit board', '', ...columns.flatMap(({ k, cards }) => [`## ${COLUMN_NAMES[k]}`, '', ...cards.flatMap(c => [
    unitText(app, unitFrom(c.card), 3),
    ...[c.stars ? `Stars: ${c.stars} of 5` : '', c.tags.length ? `Tags: ${c.tags.join(', ')}` : '', c.notes ? `Note: ${c.notes}` : ''].filter(Boolean).flatMap(x => [x, '']),
  ])])].join('\n')
}

/** One row of a comparison: a text for each unit, or a number of ten. same: all of them have the same. */
export interface CompareRow { name: string; values: string[][]; of10?: number[]; same: boolean }
/** Units side by side, row by row. A value can have more than one line. */
export function compareRows(app: AppData, units: readonly Unit[]): CompareRow[] {
  const w = app.words, own = (u: Unit) => partsOf(u.card)
  const gun = (x: CardWeapon | null): string => (x ? w.label('weapon-families', x.family) : 'None')
  const whys = (xs: readonly { why: string }[]): string[] => (xs.length ? xs.slice(0, 3).map(x => x.why) : ['Nothing stands out'])
  const row = (name: string, of: (u: Unit) => string | string[]): CompareRow => {
    const values = units.map(u => [of(u)].flat())
    return { name, values, same: values.every(v => v.join('\n') === values[0]?.join('\n')) }
  }
  const number = (name: string, of: (u: Unit) => number): CompareRow => ({ ...row(name, u => `${of(u)} of 10`), of10: units.map(of) })
  return [
    row('Side and tier', u => `${w.label('faction-flavours', own(u).flavour)}, tier ${own(u).tier.slice(1)}`),
    row('Role', u => w.label('roles', own(u).roles.primary)),
    row('Price', u => unitPrice(app, u)),
    number('Power', u => u.build.power),
    number('Complexity', u => u.card.balance.complexity),
    row('Speed', u => w.label('speed-bands', own(u).mobility.speed)),
    row('Armour', u => w.label('armour-classes', own(u).armour.class)),
    row('Main gun', u => gun(own(u).armament.primary)),
    row('Second gun', u => gun(own(u).armament.secondary)),
    row('Signature', u => [u.card.text.signature.name, u.card.text.signature.effect]),
    row('Extra parts', u => u.build.parts.filter(p => p.at !== 'action').map(p => p.name).join(', ') || 'None'),
    row('Good at', u => whys(u.card.matchups.strengths)),
    row('Bad at', u => whys(u.card.matchups.weaknesses)),
  ]
}

/** Can this card be shown everywhere? A board can come from a file that somebody changed by hand. */
export function canShow(app: AppData, c: BoardCard): boolean {
  try {
    const unit = unitFrom(c.card), { class: cls, flavour, tier, mobility, armour } = partsOf(c.card)
    if (![['classes', cls], ['faction-flavours', flavour], ['tiers', tier], ['speed-bands', mobility.speed], ['armour-classes', armour.class]].every(([list = '', id]) => choicesOf(app, list).some(o => o.id === id))) return false
    unitText(app, unit)
    compareRows(app, [unit])
    void [numbersOf(app, unit), bodyRows(app, unit), realUnitsOf(app, unit), mixText(app, unit), emptyPlaces(app, unit), kindText(app, unit), hintsOf(app.gen, c.card)]
    void [c.card.text.how_it_plays.controls.map(x => x.input), c.card.text.team_play_hook.text.length, unit.build.choice.length, unit.build.noun.length, unit.build.pitch.length]
    unitOf(c.card, unit.build, app.shop.words)
    return typeof unit.build.power === 'number' && typeof c.card.seed === 'string'
  } catch { return false }
}
