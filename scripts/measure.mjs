// Builds docs/research/odds-and-costs.md: how often the generator picks each part, next to the real units, and how
// well the cost points (rule B3) give back the real price bands. Run it after a change to the odds (S8) or the points.
//
//   node scripts/measure.mjs [--root <dir>] [--n <cards>] [--print]
//
// --n rolls that many cards (4,000 by default). --print writes the page to standard output and leaves the file alone.
// The same data gives the same page on every run. 4,000 cards take about a minute and a half, so no check runs this script;
// tests/measure.test.mjs tests its functions on small numbers.
//
// How it measures:
//   - Cards: request number i has the seed "m-<i>" and spice 1 + (i mod 5), so each spice gets a fifth of the cards. Every
//     other choice is open. The parts of the workshop are left out: they come after the card.
//   - Real units: data/units, all of them. They were picked for the research because they are interesting, so they are not
//     an exact picture of the games: heroes and giants are over-represented. They show the direction, not a target.
//   - The units of the realism section (the games of data/realism.json) are counted apart: the generator makes invented
//     units, and nearly a hundred soldiers and tanks of one war would pull every share and price towards that war. The page
//     says in one line how well the points do on them.
//   - The price of a real unit: the generator's own points (balanceOf in src/core/balance.ts) on the unit's parts, against
//     the price band the research gave it. A band is worked out inside one game, so bands of two games can be compared.
//   - Leave one game out: from every table of points in GRID the best one is chosen on all games but one, and then tried on
//     that game. This shows how well points like these do on a game that they have never seen.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadGeneratorData, REPO_ROOT } from './lib/generator-data.mjs'
import { balanceOf } from '../src/core/balance.ts'
import { indexOf } from '../src/core/data.ts'
import { roll } from '../src/core/roll.ts'

export const PAGE = 'docs/research/odds-and-costs.md'
export const CARDS = 4000

/** The lists on the page: the title, the word list, and how to read a card's or a real unit's parts. */
export const LISTS = [
  { title: 'Class', list: 'classes', of: p => [p.class] },
  { title: 'Main role', list: 'roles', of: p => [p.roles.primary] },
  { title: 'Speed', list: 'speed-bands', of: p => [p.mobility.speed] },
  { title: 'Size', list: 'sizes', of: p => [p.body.size] },
  { title: 'Armour', list: 'armour-classes', of: p => [p.armour.class] },
  { title: 'How many you can have', list: 'availability', of: p => [p.availability] },
  { title: 'Weapon family', list: 'weapon-families', of: p => weaponsOf(p).map(w => w.family) },
]

const weaponsOf = p => [p.armament.primary, p.armament.secondary, ...(p.armament.conditional ?? []).map(c => c.weapon)].filter(Boolean)
export const patternsOf = p => [p.signature, ...p.abilities].filter(Boolean).map(a => a.pattern)

/** Request number i of the measurement (see the top of the file). */
export const requestOf = i => ({ seed: `m-${i}`, spice: 1 + (i % 5) })

/** Rolls the requests from `from` up to `to`: the spice, the parts and the cost band of each card. */
export function rollCards(data, to, from = 0) {
  const out = []
  for (let i = from; i < to; i++) {
    const r = roll(data, requestOf(i))
    if (!r.ok) throw new Error(`request ${i} gave no card: ${r.reason}`)
    out.push({ spice: r.card.spice, parts: r.card.parts, band: r.card.balance.cost_band, flags: r.card.balance.flags })
  }
  return out
}

/** The real units, with their parts in the shape a card has, so that one piece of code reads both. */
export function realUnits(root = REPO_ROOT) {
  const dir = path.join(root, 'data/units')
  const units = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort().flatMap(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).units)
  return units.map(u => {
    const weapons = u.armament ?? []
    const patterns = [...new Set([...(u.abilities ?? []), ...weapons].flatMap(x => x.patterns ?? []))]
    return {
      id: u.id,
      game: u.game,
      band: u.cost_band?.band ?? null,
      parts: {
        class: u.class, tier: u.tier?.band, roles: u.roles, mobility: u.mobility, body: u.body, armour: u.armour, availability: u.availability, crew: u.crew,
        armament: { primary: weapons[0] ?? null, secondary: weapons[1] ?? null, conditional: weapons.slice(2).map(weapon => ({ weapon })) },
        signature: patterns.length ? { pattern: patterns[0], kind: 'passive' } : undefined,
        abilities: patterns.slice(1).map(pattern => ({ pattern, kind: 'passive' })),
      },
    }
  })
}

/** The units that the page compares the cards with, and apart from them the units of the realism section. */
export function splitUnits(units, root = REPO_ROOT) {
  const real = new Set(JSON.parse(fs.readFileSync(path.join(root, 'data/realism.json'), 'utf8')).games)
  return { units: units.filter(u => !real.has(u.game)), realism: units.filter(u => real.has(u.game)) }
}

/** How many per cent of the rows have each value; a row can have several values, and counts once for each. */
export function shares(rows, of) {
  const n = {}
  for (const r of rows) for (const v of new Set(of(r))) n[v] = (n[v] ?? 0) + 1
  return Object.fromEntries(Object.entries(n).map(([k, v]) => [k, (100 * v) / rows.length]))
}

/** How well guesses hit the real bands, both as ranks: per cent exact, and per cent at most one band away. */
export function hits(pairs) {
  const within = d => (100 * pairs.filter(([a, b]) => Math.abs(a - b) <= d).length) / pairs.length
  return { n: pairs.length, exact: within(0), near: within(1) }
}

/** The points a real unit gets for each thing that counts towards the cost, as the table GRID names them. */
const TRAITS = {
  t2: p => p.tier === 't2', t3: p => p.tier === 't3',
  heavy: p => p.armour.class === 'heavy', superHeavy: p => p.armour.class === 'super-heavy',
  large: p => p.body.size === 'large', huge: p => p.body.size === 'huge',
  long: p => weaponsOf(p).some(w => w.range === 'long' || w.range === 'off-screen'),
  limited: p => p.availability === 'limited', unique: p => p.availability === 'unique',
}
/** The points that are tried when one game is left out: every mix of these. The band edges stay as they are. */
const GRID = { t2: [0, 1, 2], t3: [2, 3, 4, 5], heavy: [0, 1, 2], superHeavy: [1, 2, 3, 4], large: [0, 1, 2], huge: [1, 2, 3, 4], long: [0, 1], limited: [1], unique: [0, 1, 2, 3] }

/** For each game: the best points without it, tried on it. Pairs of ranks [guess, real]. */
export function leaveOneGameOut(ix, units) {
  const bands = ix.data.rules.points.cost_bands
  const rankOf = Object.fromEntries(ix.data.vocab['cost-bands'].terms.map(t => [t.id, t.rank]))
  const guess = Array.from({ length: 60 }, (_, sum) => rankOf[Object.keys(bands).find(b => sum >= bands[b].min && (bands[b].max === undefined || sum <= bands[b].max))])
  // A strong ability keeps the points it has: what is left when every trait of the grid is taken off.
  const rows = units.map(u => ({
    game: u.game,
    real: rankOf[u.band],
    has: Object.keys(GRID).filter(k => TRAITS[k](u.parts)),
    strong: patternsOf(u.parts).length ? balanceOf(ix, { ...u.parts, tier: 't1', armour: { class: 'light' }, body: { size: 'small' }, availability: 'open', armament: { primary: null, secondary: null, conditional: [] } }).cost : 0,
  }))
  const games = [...new Set(rows.map(r => r.game))]
  const best = new Map(games.map(g => [g, { miss: Infinity }]))
  const names = Object.keys(GRID)
  const table = {}
  const walk = i => {
    if (i < names.length) {
      for (const v of GRID[names[i]]) {
        table[names[i]] = v
        walk(i + 1)
      }
      return
    }
    if (table.t2 > table.t3 || table.heavy > table.superHeavy || table.large > table.huge) return
    const miss = Object.fromEntries(games.map(g => [g, 0]))
    let all = 0
    const guesses = rows.map(r => {
      const g = guess[r.has.reduce((s, k) => s + table[k], r.strong)]
      miss[r.game] += (g - r.real) ** 2
      all += (g - r.real) ** 2
      return g
    })
    for (const g of games) if (all - miss[g] < best.get(g).miss) best.set(g, { miss: all - miss[g], guesses })
  }
  walk(0)
  return rows.map((r, i) => ({ game: r.game, pair: [best.get(r.game).guesses[i], r.real] }))
}

/** Everything the page shows, worked out from the cards and the real units. */
export function measure(data, cards, units, realism = []) {
  const ix = indexOf(data)
  const terms = list => data.vocab[list].terms.filter(t => !t.source_only)
  const rankOf = id => data.vocab['cost-bands'].terms.find(t => t.id === id).rank
  const atSpice = s => cards.filter(c => c.spice === s)
  const lists = LISTS.map(({ title, list, of }) => {
    const parts = r => of(r.parts)
    const [all, real, low, high] = [cards, units, atSpice(1), atSpice(5)].map(rows => shares(rows, parts))
    const own = data.rules.odds.lists[list]
    return { title, list, own: !!own, rows: terms(list).map(t => ({ label: t.label, number: own?.[t.id] ?? data.rules.odds.usual, cards: all[t.id] ?? 0, real: real[t.id] ?? 0, low: low[t.id] ?? 0, high: high[t.id] ?? 0 })) }
  })
  const pricesOf = list => list.filter(u => u.band && u.parts.tier).map(u => ({ game: u.game, tier: u.parts.tier, band: u.band, parts: u.parts, pair: [rankOf(balanceOf(ix, u.parts).cost_band), rankOf(u.band)] }))
  const priced = pricesOf(units)
  const out = leaveOneGameOut(ix, priced)
  const by = (rows, key) => Object.fromEntries([...new Set(rows.map(r => r[key]))].sort().map(k => [k, hits(rows.filter(r => r[key] === k).map(r => r.pair))]))
  const cost = {
    all: hits(priced.map(r => r.pair)), tiers: by(priced, 'tier'), games: by(priced, 'game'),
    unseen: hits(out.map(r => r.pair)), unseenGames: by(out, 'game'),
    bands: terms('tiers').map(({ id, label }) => {
      const mine = cards.filter(c => c.parts.tier === id)
      return { label, cards: shares(mine, c => [c.band]), real: shares(priced.filter(u => u.tier === id), u => [u.band]), outside: shares(mine, c => c.flags)['cost-outside-tier'] ?? 0 }
    }),
  }
  const speedOf = test => shares(cards.filter(c => test(c.parts)), c => [c.parts.mobility.speed])
  const heavy = [
    ['Heavy or super-heavy armour', p => ['heavy', 'super-heavy'].includes(p.armour.class)],
    ['Huge', p => p.body.size === 'huge'],
    ['All cards', () => true],
  ].map(([label, test]) => ({ label, speeds: speedOf(test) }))
  const live = data.patterns.filter(p => p.status !== 'merged' && p.status !== 'rejected' && !Object.values(data.rules.switches).flat().includes(p.id))
  const used = rows => shares(rows, r => patternsOf(r.parts))
  const [all, low, high] = [cards, atSpice(1), atSpice(5)].map(used)
  const patterns = live.map(p => ({ id: p.id, name: p.name, number: data.rules.odds.lists.patterns?.[p.id] ?? data.rules.odds.usual, cards: all[p.id] ?? 0, low: low[p.id] ?? 0, high: high[p.id] ?? 0 })).sort((a, b) => b.cards - a.cards || (a.id < b.id ? -1 : 1))
  return { cards: cards.length, units: units.length, priced: priced.length, realism: { units: realism.length, ...hits(pricesOf(realism).map(r => r.pair)) }, lists, cost, heavy, patterns, version: data.dataVersion }
}

const pct = n => (n === 0 ? '0' : n < 0.1 ? '< 0.1' : n < 10 ? n.toFixed(1) : String(Math.round(n)))
const whole = n => `${Math.round(n)}%`
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map((_, i) => (i ? '---:' : '---')).join('|')}|`, ...rows.map(r => `| ${r.join(' | ')} |`), '']

/** The page, from what measure() found. */
export function buildPage(data, m) {
  const bands = data.vocab['cost-bands'].terms
  const speeds = data.vocab['speed-bands'].terms
  const { cost, patterns } = m
  const seen = key => patterns.filter(p => p[key] > 0).length
  const title = Object.fromEntries(data.vocab.tiers.terms.map(t => [t.id, t.label]))
  const abilities = rows => table(['Ability', 'Its number', 'Cards', 'Spice 1', 'Spice 5'], rows.map(p => [p.name, p.number, pct(p.cards), pct(p.low), pct(p.high)]))
  return [
    '# How often each part comes, and what a card costs',
    '',
    '<!-- Generated by scripts/measure.mjs. Do not edit: change data/generator/rules.json (odds, counts or points) and run npm run measure. -->',
    '',
    `${m.cards.toLocaleString('en-GB')} rolled cards next to the ${m.units} real units. Measured on data version \`${m.version.slice(0, 12)}\`. The page is not rebuilt by the checks: run \`npm run measure\` after a change to the odds or the points.`,
    '',
    '## TL;DR',
    '',
    `- **Cost.** For ${m.priced} real units we know the price. The points give the right band for ${whole(cost.all.exact)} of them, and are at most one band off for ${whole(cost.all.near)}. On a game they have never seen it is ${whole(cost.unseen.exact)} and ${whole(cost.unseen.near)}.`,
    `- **Abilities.** The most common one is on ${pct(patterns[0].cards)}% of the cards, the rarest on ${pct(patterns.at(-1).cards)}%. ${seen('cards')} of ${patterns.length} came up.`,
    `- **Spice.** At spice 1, ${seen('low')} abilities came up; at spice 5, ${seen('high')}.`,
    ...(m.realism.units ? [`- **Counted apart: the ${m.realism.units} units of the realism section.** The generator makes invented units, so soldiers and tanks of one real war do not count in the tables. The points give the right band for ${whole(m.realism.exact)} of them, and are at most one band off for ${whole(m.realism.near)}.`] : []),
    '- **The real units are a direction, not a target.** They were picked because they are interesting, so heroes and giants come more often than in the games. And odd mixes should stay possible.',
    '',
    'All numbers in the tables are per cent, unless the head says otherwise.',
    '',
    '## 1. What a card costs',
    '',
    'The points are in the rule sheet, section 10 (rule B3). Here they are tried on the real units, whose price we know.',
    '',
    '### How well the points find the real price',
    '',
    '"New game" is the honest test: the points are chosen without that game, and then tried on it.',
    '',
    ...table(['Real units', 'How many', 'Right band', 'At most one off', 'New game: right band', 'New game: at most one off'], [
      ...Object.entries(cost.games).map(([g, h]) => [data.titles?.[g] ?? g, h.n, Math.round(h.exact), Math.round(h.near), Math.round(cost.unseenGames[g].exact), Math.round(cost.unseenGames[g].near)]),
      ...Object.entries(cost.tiers).map(([t, h]) => [title[t], h.n, Math.round(h.exact), Math.round(h.near), '', '']),
      ['**All**', cost.all.n, Math.round(cost.all.exact), Math.round(cost.all.near), Math.round(cost.unseen.exact), Math.round(cost.unseen.near)],
    ]),
    '### Cards and real units by tier',
    '',
    'Each cell: cards / real units.',
    '',
    ...table(['Tier', ...bands.map(b => b.label), 'Cards with the warning'], cost.bands.map(t => [t.label, ...bands.map(b => `${pct(t.cards[b.id] ?? 0)} / ${pct(t.real[b.id] ?? 0)}`), pct(t.outside)])),
    '## 2. How often each part comes',
    '',
    `"Its number" is the one in the odds table (rule S8). ${data.rules.odds.usual} is the usual number: ${data.rules.odds.usual / 2} is half as likely, ${data.rules.odds.usual * 2} twice as likely. Rarity, spice and flavour count as well. A list without a table has no such column.`,
    '',
    ...m.lists.flatMap(l => [
      `### ${l.title}`,
      '',
      ...(l.list === 'weapon-families' ? ['A card with two weapons counts for both.', ''] : []),
      ...table([l.title, ...(l.own ? ['Its number'] : []), 'Cards', 'Real units', 'Spice 1', 'Spice 5'], l.rows.map(r => [r.label, ...(l.own ? [r.number] : []), pct(r.cards), pct(r.real), pct(r.low), pct(r.high)])),
    ]),
    '### Heavy and huge units are seldom fast',
    '',
    ...table(['Cards', ...speeds.map(s => s.label)], m.heavy.map(h => [h.label, ...speeds.map(s => pct(h.speeds[s.id] ?? 0))])),
    '## 3. Abilities',
    '',
    `How many cards have each ability, as their main one or as an extra. ${patterns.length} abilities can come up on a plain request.`,
    '',
    '### The 15 most common',
    '',
    ...abilities(patterns.slice(0, 15)),
    '### The 15 rarest',
    '',
    ...abilities(patterns.slice(-15)),
  ].join('\n').trimEnd() + '\n'
}

function main(argv) {
  const value = name => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined }
  const root = path.resolve(value('--root') ?? REPO_ROOT)
  const n = Number(value('--n') ?? CARDS)
  if (!Number.isSafeInteger(n) || n < 5) {
    console.error('--n needs a whole number of 5 or more')
    process.exit(2)
  }
  const data = loadGeneratorData(root)
  const titles = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(root, 'data/games.json'), 'utf8')).games.map(g => [g.id, g.title]))
  const real = splitUnits(realUnits(root), root)
  const page = buildPage({ ...data, titles }, measure(data, rollCards(data, n), real.units, real.realism))
  if (argv.includes('--print')) process.stdout.write(page)
  else {
    fs.mkdirSync(path.dirname(path.join(root, PAGE)), { recursive: true })
    fs.writeFileSync(path.join(root, PAGE), page)
    console.log(`${PAGE} written`)
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv.slice(2))
