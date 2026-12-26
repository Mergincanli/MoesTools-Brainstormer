// Rolls concept cards from the command line: whole units, with the parts of the workshop (rule sheet, section 19).
//
//   npm run roll -- [--seed <text>] [--class <id>] [--tier <id>] [--flavour <id>] [--role <id>] [--spice <n>]
//                   [--remix <source>,<source>[,<source>]] [--lock <part>=<value>]... [--leader] [--count <n>] [--json]
//                   [--out <file>]
//                   [--parts <n>] [--guns <n>] [--self <n>] [--fit <free|mixed|best>] [--part <place>=<id>]... [--plain]
//
// --lock keeps a part of the card at a value: a word list id (--lock size=large), or JSON for a part with several
// fields (--lock 'speed="fast"', --lock 'roles={"primary":"scout","secondary":[]}'). --count rolls n cards on seeds
// made from the seed (<seed>-1, <seed>-2, ...). --leader turns that switch on (rule A13): the card may then be a leader
// whose loss costs its team the match. Each switch in data/generator/rules.json is an option of its own. --json prints
// the card objects (one object, or an array for --count); the default is a readable card in plain text. --out writes the
// output to a file instead of the screen.
//
// --remix blends two or three researched units or patterns into one card (rule sheet, section 20):
// --remix unit:sc2.zerg.zergling,pattern:burrow. A unit gives its body, its main weapon or an ability; the dice say
// which. Say it yourself with =: --remix unit:sc2.zerg.zergling=body,unit:sc2.terran.reaper=weapon+ability.
//
// What the player chooses of the workshop: --parts is how many parts are added (0 to 8), --guns how many of them are guns
// (0 to 4), --self how many of those guns shoot by themselves (you fire the others), and --fit how much the parts have to
// match (not at all, some of them, as well as they can). --part puts one part on its place: --part roof=roof-gun, with the
// weapon family and "hand" for a gun you fire yourself (--part roof=roof-gun:tesla:hand); --part rear=none keeps the
// place empty. The places are action (how the main weapon fires), twist (the rule-breaker), coax, roof, front, sides, rear,
// drive, inside and inside2. --plain leaves the workshop out and prints the card alone. A card carries the seed that gives
// it again; one that ends in ~1 or ~2 is one of the few cards looked at for the seed you gave.
// Exit codes: 0 every card rolled; 1 a roll is unavailable, or a part does not suit the unit (the reason is printed); 2 an
// unknown option or a bad value.
// The output never shows a local path.
import fs from 'node:fs'
import { randomBytes } from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadGeneratorData, loadWorkshopData } from './lib/generator-data.mjs'
import { renderCard } from './lib/render-card.mjs'
import { roll } from '../src/core/roll.ts'
import { LOCKABLE } from '../src/core/draft.ts'
import { GIVES } from '../src/core/remix.ts'
import { forge, withBuild } from '../src/core/workshop.ts'

class UsageError extends Error {}

const VALUE_OPTIONS = ['--seed', '--class', '--tier', '--flavour', '--role', '--spice', '--remix', '--lock', '--count', '--out', '--parts', '--guns', '--self', '--fit', '--part']
const FLAGS = ['--json', '--plain']
const PLACES = ['action', 'twist', 'coax', 'roof', 'front', 'sides', 'rear', 'drive', 'inside', 'inside2']

/** The part that --part names: { id, family?, hand? }, or null for an empty place. */
function partAt(value, shop) {
  const [, at, id, family, hand] = /^([a-z0-9]+)=([a-z0-9-]+)(?::(?!hand$)([a-z0-9-]+))?(:hand)?$/.exec(value) ?? []
  if (!PLACES.includes(at)) throw new UsageError(`A part is <place>=<id> with a place from ${PLACES.join(', ')}; ${value} is not one.`)
  if (id === 'none') return [at, null]
  const { actions, twists, guns, fittings } = shop.parts
  const all = at === 'action' ? actions : at === 'twist' ? twists : [...guns, ...fittings].filter(x => x.slot === at.replace(/2$/, ''))
  const part = all.find(x => x.id === id)
  if (!part) throw new UsageError(`There is no part ${id} for the place ${at}; it takes ${all.map(x => x.id).join(', ')}.`)
  if ((family || hand) && !guns.includes(part)) throw new UsageError(`${id} is not a gun, so it takes no weapon family and no "hand".`)
  if (family && !part.families.includes(family)) throw new UsageError(`${id} can be ${part.families.join(', ')}, not ${family}.`)
  return [at, { id, ...(family ? { family } : {}), ...(hand ? { hand: true } : {}) }]
}

/** The sources that --remix names: { from, gives? } each. Whether they exist is the generator's to say. */
function remixAt(value) {
  return value.split(',').map(s => {
    const [, from, gives] = /^((?:unit|pattern):[^=\s]+)(?:=(.+))?$/.exec(s.trim()) ?? []
    if (!from) throw new UsageError(`A source of a remix is unit:<id> or pattern:<id>, with =${GIVES.join('+')} for what it gives; ${s.trim() || 'nothing'} is not one.`)
    return { from, ...(gives ? { gives: gives.split('+') } : {}) }
  })
}

/** Reads the command line into options; throws a UsageError with one sentence when it cannot. */
export function parseArgs(argv, defaults, shop) {
  const count = (name, value, max) => {
    if (!/^\d+$/.test(value) || Number(value) > max) throw new UsageError(`The option ${name} takes a whole number from 0 to ${max}, not ${value}.`)
    return Number(value)
  }
  const flags = [...FLAGS, ...(defaults.switches ?? []).map(s => `--${s}`)]
  const opts = { seed: undefined, inputs: {}, spice: defaults.spice, locks: {}, switches: [], remix: undefined, count: 1, json: false, plain: false, out: undefined, workshop: {} }
  for (let i = 0; i < argv.length; i++) {
    let a = argv[i]
    let value
    const eq = a.indexOf('=')
    if (a.startsWith('--') && eq > 0 && VALUE_OPTIONS.includes(a.slice(0, eq))) {
      value = a.slice(eq + 1)
      a = a.slice(0, eq)
    }
    if (flags.includes(a)) {
      if (FLAGS.includes(a)) opts[a.slice(2)] = true
      else opts.switches.push(a.slice(2))
      continue
    }
    if (!VALUE_OPTIONS.includes(a)) throw new UsageError(`Unknown option ${a}; the options are ${[...VALUE_OPTIONS, ...flags].join(', ')}.`)
    if (value === undefined) {
      value = argv[++i]
      if (value === undefined) throw new UsageError(`The option ${a} needs a value.`)
    }
    switch (a) {
      case '--seed':
        if (!value) throw new UsageError('The seed must be at least one character.')
        opts.seed = value
        break
      case '--class': case '--tier': case '--flavour': case '--role':
        opts.inputs[a.slice(2)] = value
        break
      case '--spice':
        if (!/^\d+$/.test(value)) throw new UsageError(`The spice must be a whole number, not ${value}.`)
        opts.spice = Number(value)
        break
      case '--count':
        if (!/^\d+$/.test(value) || Number(value) < 1 || Number(value) > 1000) throw new UsageError(`The count must be a whole number from 1 to 1000, not ${value}.`)
        opts.count = Number(value)
        break
      case '--out':
        opts.out = value
        break
      case '--remix':
        opts.remix = remixAt(value)
        break
      case '--parts':
        opts.workshop.parts = count(a, value, shop.rules.parts.max)
        break
      case '--guns': case '--self':
        opts.workshop[a.slice(2)] = count(a, value, shop.rules.guns.max)
        break
      case '--fit':
        if (!['free', 'mixed', 'best'].includes(value)) throw new UsageError(`The option --fit takes free, mixed or best, not ${value}.`)
        opts.workshop.fit = value
        break
      case '--part': {
        const [at, part] = partAt(value, shop)
        opts.workshop.keep = { ...opts.workshop.keep, [at]: part }
        break
      }
      case '--lock': {
        const at = value.indexOf('=')
        const part = at > 0 ? value.slice(0, at) : ''
        if (!LOCKABLE.includes(part)) throw new UsageError(`A lock is <part>=<value> with a part from ${LOCKABLE.join(', ')}; ${value} is not one.`)
        const raw = value.slice(at + 1)
        let v = raw
        if (/^[[{"]/.test(raw) || raw === 'null' || /^-?\d+$/.test(raw)) {
          try {
            v = JSON.parse(raw)
          } catch {
            throw new UsageError(`The value of the lock on ${part} is not valid JSON: ${raw}`)
          }
        }
        opts.locks[part] = v
        break
      }
    }
  }
  if (opts.plain && Object.keys(opts.workshop).length) throw new UsageError('With --plain the card has no parts, so the options of the workshop say nothing.')
  return opts
}

/** The requests of a run: one seed, or `count` seeds made from it. */
export function requestsOf(opts) {
  const seeds = opts.count === 1 ? [opts.seed] : Array.from({ length: opts.count }, (_, i) => `${opts.seed}-${i + 1}`)
  return seeds.map(seed => ({ seed, spice: opts.spice, inputs: opts.inputs, locks: opts.locks, switches: opts.switches, ...(opts.remix ? { remix: opts.remix } : {}) }))
}

/** Rolls the cards of a run; the text to print, the problems and the exit code. */
export function run(argv, data = loadGeneratorData(), shop = loadWorkshopData()) {
  let opts
  try {
    opts = parseArgs(argv, { spice: data.rules.defaults.spice, switches: Object.keys(data.rules.switches) }, shop)
  } catch (e) {
    if (e instanceof UsageError) return { out: '', err: e.message, code: 2 }
    throw e
  }
  opts.seed ??= randomBytes(4).toString('hex')
  const cards = []
  const problems = []
  let code = 0
  for (const request of requestsOf(opts)) {
    const r = opts.plain ? roll(data, request) : forge(data, shop, request, opts.workshop)
    if (r.ok) {
      cards.push(opts.plain ? r.card : withBuild(r.card, r.build, opts.workshop))
      for (const [at, part] of Object.entries(opts.workshop.keep ?? {})) {
        if (!part || r.build.parts.some(p => p.at === at)) continue
        problems.push(`The part ${part.id} does not suit the unit for seed ${request.seed}, so that place stays empty.`)
        code = 1
      }
    }
    else if (r.attempts === 0) return { out: '', err: `${r.reason[0].toUpperCase()}${r.reason.slice(1)}.`, code: 2 }
    else {
      problems.push(`The card for seed ${request.seed} is unavailable: ${r.reason}.`)
      code = 1
    }
  }
  const out = opts.json ? `${JSON.stringify(opts.count === 1 ? cards[0] ?? null : cards, null, 2)}\n` : cards.map(c => renderCard(c, data)).join('\n---\n\n')
  return { out, err: problems.join('\n'), code, file: opts.out, cards }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = run(process.argv.slice(2))
  if (r.file !== undefined && r.code !== 2) {
    fs.writeFileSync(r.file, r.out, 'utf8')
    console.log(`${r.cards.length} card${r.cards.length === 1 ? '' : 's'} written.`)
  } else if (r.out) process.stdout.write(r.out.endsWith('\n') ? r.out : `${r.out}\n`)
  if (r.err) console.error(r.err)
  process.exitCode = r.code
}
