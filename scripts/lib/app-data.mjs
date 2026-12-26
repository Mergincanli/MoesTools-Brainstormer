// The app's two data files, made from data/ when the app is built or served (vite.config.ts). generator.json has what
// a roll needs: the same data as `npm run roll`, without the sources and the review notes. library.json has what the
// library shows of each researched unit and each pattern. The real names are in both, for the layer that shows them
// and for the library; a card never has them.
import fs from 'node:fs'
import path from 'node:path'
import { REPO_ROOT, loadGeneratorData, loadWorkshopData } from './generator-data.mjs'

const read = (root, file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'))
const jsonIn = (root, dir) => fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith('.json')).sort().map(f => read(root, `${dir}/${f}`))

/** Fields of a pattern that are for its researchers only. */
const NOTES = new Set(['sources', 'review'])
const EXAMPLE_NOTES = new Set(['note', 'confidence'])

function withoutNotes(x, example = false) {
  if (Array.isArray(x)) return x.map(y => withoutNotes(y, example))
  if (!x || typeof x !== 'object') return x
  return Object.fromEntries(Object.entries(x)
    .filter(([k]) => !NOTES.has(k) && !(example && EXAMPLE_NOTES.has(k)))
    .map(([k, v]) => [k, withoutNotes(v, example || k === 'other_examples' || k === 'shooter_analogues')]))
}

const unitsOf = root => jsonIn(root, 'data/units').flatMap(f => f.units)
const gamesOf = root => new Map(read(root, 'data/games.json').games.map(g => [g.id, g]))

/** What the generator and the workshop read, and the names of the real units and games. */
export function generatorFile(root = REPO_ROOT) {
  const data = loadGeneratorData(root), games = gamesOf(root)
  return {
    generator: { ...data, patterns: data.patterns.map(p => withoutNotes(p)) },
    workshop: loadWorkshopData(root),
    names: {
      units: Object.fromEntries(unitsOf(root).map(u => [u.id, { name: u.name, game: u.game }])),
      games: Object.fromEntries([...games].map(([id, g]) => [id, g.title])),
    },
  }
}

const pairs = xs => (xs ?? []).map(x => ({ ref: x.ref, why: x.why }))

/** One researched unit as the library shows it. */
function libraryUnit(u, games) {
  const game = games.get(u.game)
  return {
    id: u.id, name: u.name, game: u.game, faction: game?.factions?.find(f => f.id === u.faction)?.name ?? u.faction,
    sides: u.flavour_affinity ?? [], class: u.class, role: u.roles.primary, also: u.roles.secondary ?? [],
    tier: u.tier.band ?? null, cost: u.cost_band?.band ?? null,
    base: u.mobility.base, speed: u.mobility.speed, plan: u.body.plan, size: u.body.size, armour: u.armour.class, crew: u.crew.model,
    guns: u.armament.map(w => ({ slot: w.slot, family: w.family, text: w.summary })),
    abilities: u.abilities.map(a => ({ name: a.name, kind: a.kind, text: a.summary, patterns: a.patterns })),
    good: pairs(u.strengths), bad: pairs(u.weaknesses), beatenBy: pairs(u.countered_by), beats: pairs(u.counters), goesWith: pairs(u.combos),
    memorable: u.memorable, asPlayer: u.as_player, sources: u.sources.map(s => ({ url: s.url, title: s.title })),
  }
}

/** One pattern as the library shows it: an ability, whatever unit it is on. A related pattern that is only planned is left out. */
function libraryAbility(p, written) {
  const t = p.player_translation
  return {
    id: p.id, name: p.name, kind: p.category, text: p.summary, short: t.summary, asUser: t.as_user, asTarget: t.as_target, counterplay: p.counterplay,
    team: { level: p.team_play.potential, text: p.team_play.notes }, build: p.build_difficulty.level,
    fit: { score: p.shooter_fit.score, why: p.shooter_fit.reason },
    classes: p.generator.classes, rarity: p.generator.rarity, tier: p.generator.min_tier,
    versions: p.variants.map(v => ({ name: v.name, text: v.summary })), units: p.source_units, related: p.related.map(r => r.id).filter(id => written.has(id)),
  }
}

/** Every researched unit and every pattern in use, for the library. */
export function libraryFile(root = REPO_ROOT) {
  const patterns = jsonIn(root, 'data/patterns').filter(p => p.status !== 'merged' && p.status !== 'rejected'), written = new Set(patterns.map(p => p.id))
  const games = gamesOf(root), byName = (a, b) => a.name.localeCompare(b.name, 'en') || (a.id < b.id ? -1 : 1)
  return {
    units: unitsOf(root).map(u => libraryUnit(u, games)).sort(byName),
    abilities: patterns.map(p => libraryAbility(p, written)).sort(byName),
  }
}
