// Builds docs/research/coverage.md, the coverage report of docs/proposal.md, section 2.2: games by class, units per
// franchise, patterns per category, patterns by how many franchises use them, units without tiers or prices, rule breaks
// and vocabulary gaps. Everything on the page is counted from data/, so it can be built again after any change.
//
//   node scripts/build-coverage.mjs [--root <dir>] [--check]
//
// --check builds the page in memory and exits 1 when the file on disk differs (byte for byte, line endings included);
// without it the page is written.
//
// How it counts:
//   - A pattern counts unless its status is merged or rejected. A unit counts for a pattern when it links it through an
//     ability, a weapon or a mode (linkedPatterns in sync-patterns.mjs). A link to a merged pattern counts for the
//     pattern it was merged into.
//   - A franchise uses a pattern when one of its researched units links it, or when the pattern file names one of its games
//     as an example (other_examples and shooter_analogues, whose franchise field is there for this count). Capitals make no
//     difference to a franchise's name. The examples of a merged pattern go with it to the pattern it was merged into.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { linkedPatterns } from './sync-patterns.mjs'

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const PAGE = 'docs/research/coverage.md'

const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'))
const byText = (a, b) => (a < b ? -1 : a > b ? 1 : 0)

/** The data the report counts. The word lists come keyed by id, each term keyed by id. */
export function loadCoverageData(root = REPO_ROOT) {
  const files = dir => fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith('.json')).sort().map(f => readJson(path.join(root, dir, f)))
  return {
    games: readJson(path.join(root, 'data/games.json')).games,
    units: files('data/units').flatMap(d => d.units),
    patterns: files('data/patterns'),
    registry: readJson(path.join(root, 'data/pattern-registry.json')).patterns,
    vocab: Object.fromEntries(files('data/vocab').map(v => [v.id, v])),
  }
}

/** Is this pattern counted? Merged and rejected ones are not. */
export const counted = p => p.status !== 'merged' && p.status !== 'rejected'

/**
 * Every counted pattern with the units and franchises that use it, sorted by id:
 * { pattern, units: unit ids, researched: franchises with a researched unit, franchises: those and the examples' }.
 */
export function patternUse({ games, units, patterns }) {
  const byId = new Map(patterns.map(p => [p.id, p]))
  // The pattern a link counts for: merged ones lead to where they went.
  const target = id => {
    const seen = new Set()
    while (byId.get(id)?.status === 'merged' && !seen.has(id)) {
      seen.add(id)
      id = byId.get(id).merged_into
    }
    return id
  }
  const franchiseOf = new Map(games.map(g => [g.id, g.franchise]))
  const use = new Map(patterns.filter(counted).map(p => [p.id, { pattern: p, units: new Set(), researched: new Set(), franchises: new Set() }]))
  for (const u of units) {
    for (const id of linkedPatterns(u)) {
      const row = use.get(target(id))
      if (!row) continue
      row.units.add(u.id)
      row.researched.add(franchiseOf.get(u.game))
      row.franchises.add(franchiseOf.get(u.game))
    }
  }
  for (const p of patterns) {
    if (p.status === 'rejected') continue
    const row = use.get(target(p.id))
    if (!row) continue
    for (const { franchise } of [...(p.other_examples || []), ...(p.shooter_analogues || [])]) {
      if (franchise && ![...row.franchises].some(f => f.toLowerCase() === franchise.toLowerCase())) row.franchises.add(franchise)
    }
  }
  return [...use.values()]
    .map(r => ({ pattern: r.pattern, units: [...r.units].sort(byText), researched: [...r.researched].sort(byText), franchises: [...r.franchises].sort(byText) }))
    .sort((a, b) => byText(a.pattern.id, b.pattern.id))
}

// ------------------------------------------------------------------ rule breaks and gaps in plain words

const labelOf = (vocab, list, id) => vocab[list]?.terms.find(t => t.id === id)?.label ?? id
// The word list behind the kinds of link a rule's "requires" names.
const LINK_LIST = { damage: 'damage-types', delivery: 'weapon-delivery', range: 'range-bands', speed: 'speed-bands', target: 'target-types', hits: 'target-types', 'weapon-trait': 'weapon-traits', category: 'pattern-categories' }

/** A recorded rule break in plain words, from the exact rule string the validator writes. */
export function ruleInWords(rule, { vocab, patterns = [] }) {
  const m = /^([a-z-]+):(\S+) (\S+) (\S+)$/.exec(rule)
  if (!m || !vocab[m[1]]) return rule
  const [, list, term, kind, value] = m
  const what = `${labelOf(vocab, list, term)} (${vocab[list].label.toLowerCase()})`
  if (kind === 'min_tier') return `${what} below ${labelOf(vocab, 'tiers', value)}`
  if (kind === 'classes') return `${what} on the class ${labelOf(vocab, 'classes', value)}`
  if (kind === 'requires') {
    const link = ref => {
      const [k, atLeast, id] = /^([a-z-]+):(>=)?(\S+)$/.exec(ref)?.slice(1) ?? [ref]
      const name = k === 'pattern' ? patterns.find(p => p.id === id)?.name ?? id : labelOf(vocab, LINK_LIST[k], id)
      return `${k === 'hits' ? 'target' : k} "${name}"${atLeast ? ' or more' : ''}`
    }
    return `${what} without any of these: ${value.split('|').map(link).join(', ')}`
  }
  const allowed = kind.startsWith('allowed.') && vocab[kind.slice('allowed.'.length)]
  return allowed ? `${what} with ${labelOf(vocab, allowed.id, value)} (${allowed.label.toLowerCase()})` : `${what}: ${kind} ${value}`
}

// The headings of the gap section, and the fields under each. A field is a note's path without its numbers and without the
// mode it stands in. What no heading takes goes under the last one.
const GAP_GROUPS = [
  ['Roles', ['roles', 'roles/primary', 'roles/secondary']],
  ['Body plans', ['body/plan']],
  ['Mobility types', ['mobility/base']],
  ['Damage types', ['armament/damage']],
  ['Mechanics without a pattern of their own', ['abilities/patterns', 'armament/patterns', 'via']],
  ['Weapon families', ['armament/family']],
  ['Weapon traits', ['armament/traits']],
  ['Unit classes', ['class']],
  ['What happens on death', ['on_death/outcomes']],
  ['Armour models and classes', ['armour/models', 'armour/class']],
]
const OTHER_GAPS = 'Everything else'
// The word list each field takes its terms from.
const FIELD_LIST = {
  roles: 'roles', 'roles/primary': 'roles', 'roles/secondary': 'roles', 'body/plan': 'bodies', class: 'classes', nature: 'nature',
  'mobility/base': 'mobility', 'mobility/traits': 'mobility-traits', 'mobility/handling': 'handling', 'mobility/speed': 'speed-bands',
  'armament/damage': 'damage-types', 'armament/family': 'weapon-families', 'armament/traits': 'weapon-traits', 'armament/mount': 'aim-models',
  'armament/can_target': 'target-types', 'armament/range': 'range-bands', 'on_death/outcomes': 'on-death', 'armour/models': 'armour-models',
  'armour/class': 'armour-classes', 'crew/model': 'crew-models', 'cost_band/band': 'cost-bands', 'sensors/traits': 'sensor-traits', resources: 'resources',
}
const gapField = p => p.split('/').filter(s => !/^\d+$/.test(s)).join('/').replace(/^modes\//, '')

/**
 * The gap notes of the units, by group: { title, notes: [{ unit, field, used, wanted, exists }] }. exists says that every
 * word of 'wanted' is a term of the field's list already: then the list has the term, and the field rules chose another.
 * Terms are written with their labels; a note without a 'wanted' gives its explanation there.
 */
export function gapGroups({ units, vocab }) {
  const groups = [...GAP_GROUPS.map(([title]) => title), OTHER_GAPS].map(title => ({ title, notes: [] }))
  for (const u of units) {
    for (const note of u.fit_notes || []) {
      const field = gapField(note.path)
      const list = vocab[FIELD_LIST[field]]
      // The labels when the text is nothing but terms of the list, else undefined.
      const terms = text => {
        const ids = (text || '').split(/, | or | and /).map(s => s.trim()).filter(Boolean)
        return ids.length && ids.every(id => list?.terms.some(t => t.id === id)) ? ids.map(id => labelOf(vocab, list.id, id)).join(', ') : undefined
      }
      const at = GAP_GROUPS.findIndex(([, fields]) => fields.includes(field))
      const wanted = terms(note.wanted)
      groups[at < 0 ? groups.length - 1 : at].notes.push({
        unit: u.id, field, used: terms(note.used) ?? note.used ?? '', wanted: wanted ?? (note.wanted || note.note || ''), exists: wanted !== undefined,
      })
    }
  }
  return groups.filter(g => g.notes.length)
}

// ------------------------------------------------------------------ the page

const cell = s => String(s).replace(/\s+/g, ' ').trim().replace(/\|/g, '\\|')
const table = (head, rows, right = []) => [
  `| ${head.join(' | ')} |`,
  `|${head.map((_, i) => (right.includes(i) ? '---:' : '---')).join('|')}|`,
  ...rows.map(r => `| ${r.map(cell).join(' | ')} |`),
]
const n = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`
const listOf = xs => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`)

/** The page's text. */
export function buildCoverage(data = loadCoverageData()) {
  const { games, units, patterns, registry, vocab } = data
  const gameById = new Map(games.map(g => [g.id, g]))
  const unitsOf = g => units.filter(u => u.game === g.id)
  const researched = games.filter(g => unitsOf(g).length)
  const classes = vocab.classes.terms
  const use = patternUse(data)
  const live = patterns.filter(counted)
  // A unit's name with its game, and with its faction where two units of the game share the name.
  const nameOf = new Map(units.map(u => {
    const g = gameById.get(u.game)
    const twin = units.some(x => x !== u && x.game === u.game && x.name === u.name)
    return [u.id, `${u.name} (${g?.title ?? u.game}${twin ? `, ${g?.factions?.find(f => f.id === u.faction)?.name ?? u.faction}` : ''})`]
  }))

  const classCount = classes.map(c => units.filter(u => u.class === c.id).length)
  const franchises = [...new Set(games.map(g => g.franchise))]
    .map(name => ({ name, games: games.filter(g => g.franchise === name) }))
    .map(f => ({ ...f, count: f.games.reduce((s, g) => s + unitsOf(g).length, 0) }))
  const covered = franchises.filter(f => f.count).sort((a, b) => b.count - a.count || byText(a.name, b.name))
  const noTier = units.filter(u => !u.tier?.band)
  const noCost = units.filter(u => !u.cost_band?.band)
  const breaks = units.flatMap(u => (u.atypical || []).map(a => ({ unit: u.id, ...a })))
  const gaps = gapGroups(data)
  const allGaps = gaps.flatMap(g => g.notes)
  const single = use.filter(r => r.franchises.length === 1)
  const singleResearched = use.filter(r => r.researched.length === 1)
  const unwritten = registry.filter(r => !patterns.some(p => p.id === r.id))
  const away = patterns.filter(p => !counted(p))

  const lines = [
    '<!-- Generated from the JSON in data/ by scripts/build-coverage.mjs. Edit the JSON, not this file. -->',
    '',
    '# Coverage report',
    '',
    'What the research covers so far, and where it is thin. Every number is counted from the data by `npm run coverage`.',
    '',
    '## TL;DR',
    '',
    `- **Units:** ${units.length} from ${n(researched.length, 'game')} of ${n(covered.length, 'franchise')}. ${n(games.length - researched.length, 'game')} on the list ${games.length - researched.length === 1 ? 'has' : 'have'} no units yet.`,
    `- **Patterns:** ${live.length}${away.length ? `, without the ${away.length} that were merged or rejected` : ''}. ${use.filter(r => r.franchises.length >= 5).length} of them are known from five or more franchises, and ${single.length} from one only.`,
    `- **Thinnest classes:** ${listOf(classes.map((c, i) => ({ c, k: classCount[i] })).sort((a, b) => a.k - b.k).slice(0, 3).map(x => `${x.c.label} (${n(x.k, 'unit')})`))}.`,
    `- **No tier:** ${n(noTier.length, 'unit')}. **No price:** ${n(noCost.length, 'unit')}.`,
    `- **Rule breaks:** ${breaks.length}, on ${new Set(breaks.map(b => b.unit)).size} units. These are real units that do something our rules call unusual.`,
    `- **Vocabulary gaps:** ${allGaps.length} notes on ${new Set(allGaps.map(g => g.unit)).size} units. The most are on ${listOf(gaps.filter(g => g.title !== OTHER_GAPS).sort((a, b) => b.notes.length - a.notes.length).slice(0, 3).map(g => `${g.title.toLowerCase()} (${g.notes.length})`))}. In ${allGaps.filter(g => !g.exists).length} of them the word lists have no such term; in the other ${allGaps.filter(g => g.exists).length} they have it, and the field rules chose another.`,
    '',
    '## 1. Games by class',
    '',
    'How many units of each class were researched in each game.',
    '',
    ...table(
      ['Game', ...classes.map(c => c.label), 'All'],
      [
        ...researched.map(g => [g.title, ...classes.map(c => unitsOf(g).filter(u => u.class === c.id).length || ''), unitsOf(g).length]),
        ['**All games**', ...classCount.map(k => `**${k}**`), `**${units.length}**`],
      ],
      [...classes.map((_, i) => i + 1), classes.length + 1],
    ),
    '',
    `No units yet: ${listOf(games.filter(g => !unitsOf(g).length).map(g => g.title))}.`,
    '',
    '## 2. Units per franchise',
    '',
    ...table(['Franchise', 'Games with units', 'Units', 'Share'], covered.map(f => [f.name, listOf(f.games.filter(g => unitsOf(g).length).map(g => g.title)), f.count, `${Math.round((100 * f.count) / units.length)}%`]), [2, 3]),
    '',
    '## 3. Patterns per category',
    '',
    'Each pattern counts once, under its main category. "Also in" counts the patterns that name the category as a second one.',
    'A unit counts once in a category, however many of its patterns it uses.',
    '',
    ...table(
      ['Category', 'Patterns', 'Also in', 'Units that use one'],
      vocab['pattern-categories'].terms.map(c => {
        const rows = use.filter(r => r.pattern.category === c.id)
        return { c, k: rows.length, also: live.filter(p => (p.also_in || []).includes(c.id)).length, u: new Set(rows.flatMap(r => r.units)).size }
      }).sort((a, b) => b.k - a.k || byText(a.c.label, b.c.label)).map(x => [x.c.label, x.k, x.also, x.u]),
      [1, 2, 3],
    ),
    '',
    ...(unwritten.length ? [`In the registry without a pattern file: ${listOf(unwritten.map(r => `${r.name} (\`${r.id}\`)`))}. No researched unit needs ${unwritten.length === 1 ? 'it' : 'them'} yet, so ${unwritten.length === 1 ? 'it is' : 'they are'} not counted.`, ''] : []),
    '## 4. Patterns by how many franchises use them',
    '',
    'Counted in two ways. *Researched* counts the franchises whose units in this database use the pattern. *Known* adds the',
    'games that the pattern file names as examples, so it says how far the idea has spread.',
    '',
    ...(() => {
      const top = Math.max(...use.map(r => r.franchises.length))
      return table(['Franchises', 'Patterns, researched', 'Patterns, known'], Array.from({ length: top }, (_, i) => i + 1)
        .map(k => [k, use.filter(r => r.researched.length === k).length, use.filter(r => r.franchises.length === k).length])
        .filter(([, a, b]) => a || b).map(([k, a, b]) => [k, a || '', b || '']), [0, 1, 2])
    })(),
    '',
    `${singleResearched.length} patterns rest on units of one franchise. Each pattern, the most widespread first:`,
    '',
    ...table(
      ['Pattern', 'Category', 'Units', 'Researched', 'Known'],
      [...use].sort((a, b) => b.franchises.length - a.franchises.length || b.researched.length - a.researched.length || b.units.length - a.units.length || byText(a.pattern.id, b.pattern.id))
        .map(r => [`${r.pattern.name} (\`${r.pattern.id}\`)`, vocab['pattern-categories'].terms.find(t => t.id === r.pattern.category)?.label ?? r.pattern.category, r.units.length, r.researched.length, r.franchises.length]),
      [2, 3, 4],
    ),
    '',
    '## 5. Units without tiers or prices',
    '',
    ...(() => {
      const both = [...new Set([...noTier, ...noCost])]
      if (!both.length) return ['None: every unit has a tier and a price band.']
      return [
        ...table(['Game', 'Units', 'No tier', 'No price'], researched.filter(g => both.some(u => u.game === g.id)).map(g => [
          g.title, both.filter(u => u.game === g.id).map(u => u.name).join(', '), noTier.filter(u => u.game === g.id).length, noCost.filter(u => u.game === g.id).length,
        ]), [2, 3]),
        '',
        ...both.reduce((games_, u) => (games_.includes(u.game) ? games_ : [...games_, u.game]), []).map(id => gameById.get(id)).filter(g => g && (g.has_tiers === false || g.has_costs === false))
          .map(g => `${g.title} has ${g.has_tiers === false && g.has_costs === false ? 'no tiers and no prices during a fight' : g.has_tiers === false ? 'no tiers' : 'no prices during a fight'}, so its units have none here either.`),
      ]
    })(),
    '',
    '## 6. Rule breaks',
    '',
    'A combination rule says which parts normally go together. A real unit may break one, and then its file records it. Rules that',
    'many units break may be too strict.',
    '',
    ...(() => {
      const byRule = new Map()
      for (const b of breaks) byRule.set(b.rule, new Set([...(byRule.get(b.rule) || []), b.unit]))
      return table(['What the unit has', 'Units', 'Which'], [...byRule].map(([rule, us]) => ({ text: ruleInWords(rule, data), us: [...us] }))
        .sort((a, b) => b.us.length - a.us.length || byText(a.text, b.text)).map(x => [x.text, x.us.length, x.us.map(id => nameOf.get(id)).join(', ')]), [1])
    })(),
    '',
    '## 7. Vocabulary gaps',
    '',
    'Places where the term a unit got is not the term its researcher wanted. There are two kinds:',
    '',
    '- **No such term:** the word list has nothing for it. These feed the next version of the word lists.',
    '- **Another term won:** the list has the term, but the field rules gave the unit another one.',
    '',
    ...table(['Where', 'Notes', 'No such term', 'Another term won'], gaps.map(g => [g.title, g.notes.length, g.notes.filter(x => !x.exists).length || '', g.notes.filter(x => x.exists).length || '']), [1, 2, 3]),
    '',
    ...gaps.flatMap(g => {
      const other = g.title === OTHER_GAPS
      return [
        `### ${g.title}`,
        '',
        ...table([...(other ? ['Field'] : []), 'Unit', 'Got', 'Wanted'], [...g.notes].sort((a, b) => Number(a.exists) - Number(b.exists) || (other ? byText(a.field, b.field) : 0) || byText(a.unit, b.unit))
          .map(x => [...(other ? [`\`${x.field}\``] : []), nameOf.get(x.unit), x.used || '(nothing)', x.exists ? `${x.wanted} *(another term won)*` : x.wanted])),
        '',
      ]
    }),
  ]
  const text = `${lines.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd()}\n`
  if (!text.isWellFormed()) throw new Error(`${PAGE}: text has a lone surrogate and cannot be written as UTF-8`)
  return text
}

const USAGE = 'usage: node scripts/build-coverage.mjs [--root <dir>] [--check]'

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const check = args.includes('--check')
  const rest = args.filter(a => a !== '--check')
  if (rest.length && !(rest.length === 2 && rest[0] === '--root')) {
    console.error(`unknown argument: ${rest[0]}\n${USAGE}`)
    process.exit(2)
  }
  const root = path.resolve(rest[1] || REPO_ROOT)
  const text = buildCoverage(loadCoverageData(root))
  const file = path.join(root, PAGE)
  if (check) {
    let same = false
    try {
      same = fs.readFileSync(file).equals(Buffer.from(text, 'utf8'))
    } catch {
      same = false
    }
    console.log(same ? `${PAGE} is up to date` : `out of date: ${PAGE}; run npm run coverage`)
    process.exitCode = same ? 0 : 1
  } else {
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, text, 'utf8')
    console.log(`${PAGE} written`)
  }
}
