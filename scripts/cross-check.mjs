// The cross-check (tests T3 and T4 of docs/generator-rules.md, and random locks): whole units, cards with the parts of
// the workshop (section 19), rolled by the generator (src/core/) are judged by code that is separate from it: the
// rolled-card checker (scripts/check-cards.mjs) and the validator's card rules.
//
// Usage: node scripts/cross-check.mjs t3 [--n 10000] [--out <file.json>]
//        node scripts/cross-check.mjs t4 [--seeds 20] [--shard <i>/<n>] [--out <file.json>]
//        node scripts/cross-check.mjs t6 [--n 1000] [--shard <i>/<n>] [--out <file.json>]
//        node scripts/cross-check.mjs remix [--n 1000] [--shard <i>/<n>] [--out <file.json>]
//   t3   n random requests (each input open or chosen at even odds, a random spice), one seed each
//   t4   every combination of inputs: 7 class choices (6 or open) x 4 tiers x 4 flavours x 17 roles x 5 spices,
//        each with the given number of seeds; --shard 0/4 ... 3/4 splits the combinations over four runs
//   t6   n random requests as in t3; each card is rolled again on another seed with the same inputs and spice and 1 to 5
//        of its own parts locked. Both cards are judged, and each locked part must be on the second one (without its
//        seat, which follows the crew: section 18, "Locks"). The first card shows that a card with these parts exists, so
//        a refusal is a failure. --shard takes every n-th request, as in t4
//   remix  n random remixes (section 20) of two or three researched units and patterns, half of them with what a source gives
//        chosen, half with one input. Not every pair can blend, so a refusal is counted and shown but is no failure,
//        unless the generator calls the request itself wrong
//   --out  writes the full result (counts, the unavailable combinations, a few examples per rule code) as JSON
//
// Output: one summary on standard output. Exit codes: 0 every card passes and nothing is unavailable that should
// roll; 1 a card fails a check, a roll throws, a combination is unavailable that the data does not rule out, or no card
// was checked at all; 2 bad usage (an unknown option, a missing value, a count that is not a whole number of 1 or more).
//
// Unavailable by the data: a chosen role whose word-list entry does not allow the chosen class (today role transport
// with class infantry or drone). Nothing else may be unavailable.
//
// Every request turns each switch (rule A13) on at even odds, and the card must name the ones that are on.
//
// Every request also makes choices in the workshop, each one at even odds (how many parts and guns, who fires them, how
// much they have to match). In t3 the match may be any of the three; t4 and t6 look at one card for each request, so that a
// combination of inputs that has no card shows.
//
// The requests come from this file's own small random generator, not from the generator's dice. Full runs are slow
// (about 25 ms a roll): t3 with 10,000 units takes about ten minutes, t4 with 20 seeds about 80 minutes of
// processor time; in t6 a refused lock can cost some seconds. tests/cross-check.test.mjs runs a small slice of each on
// every `npm test`.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadGeneratorData, loadWorkshopData } from './lib/generator-data.mjs'
import { loadCheckData, checkCard, remixGives, validateCards } from './check-cards.mjs'
import { forge, withBuild } from '../src/core/workshop.ts'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SPICES = [1, 2, 3, 4, 5]

/** The lists the requests are built from, read from the word lists (terms a card can use). */
export function inputLists(root = ROOT) {
  const terms = id => JSON.parse(fs.readFileSync(path.join(root, 'data', 'vocab', `${id}.json`), 'utf8')).terms
  const usable = id => terms(id).filter(t => !t.source_only)
  const roles = usable('roles')
  return {
    classes: usable('classes').map(t => t.id),
    tiers: usable('tiers').map(t => t.id),
    flavours: usable('faction-flavours').map(t => t.id),
    roles: roles.map(t => t.id),
    roleClasses: Object.fromEntries(roles.map(t => [t.id, t.classes ?? null])),
    switches: Object.keys(JSON.parse(fs.readFileSync(path.join(root, 'data/generator/rules.json'), 'utf8')).switches),
  }
}

function mulberry32(a) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Random choices in the workshop, each one open or made at even odds. looks: how much the parts have to match. */
function choices(rnd, looks) {
  const maybe = n => (rnd() < 0.5 ? undefined : Math.floor(rnd() * n))
  const out = { parts: maybe(9), guns: maybe(5), self: maybe(4), fit: looks[Math.floor(rnd() * looks.length)] }
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v !== undefined))
}

/** Each switch, on at even odds. */
const switchesOn = (rnd, lists) => lists.switches.filter(() => rnd() < 0.5)

/** n random requests: each input open or chosen at even odds, a random spice, the seed 't3-<i>'. */
export function* requestsT3(lists, n, from = 20261113, looks = ['free', 'free', undefined, 'best']) {
  const rnd = mulberry32(from), shop = mulberry32(from + 1), modes = mulberry32(from + 2)
  const pick = list => list[Math.floor(rnd() * list.length)]
  const maybe = list => (rnd() < 0.5 ? null : pick(list))
  for (let i = 0; i < n; i++) {
    yield { seed: `t3-${i}`, spice: pick(SPICES), inputs: { class: maybe(lists.classes), tier: maybe(lists.tiers), flavour: maybe(lists.flavours), role: maybe(lists.roles) }, switches: switchesOn(modes, lists), workshop: choices(shop, looks) }
  }
}

/** Every combination of inputs, each with `seeds` seeds; shard i of n takes every n-th combination. */
export function* requestsT4(lists, seeds, shard = 0, of = 1) {
  let k = 0
  const shop = mulberry32(20261223 + shard), modes = mulberry32(20261333 + shard)
  for (const c of [null, ...lists.classes])
    for (const t of [null, ...lists.tiers])
      for (const f of [null, ...lists.flavours])
        for (const r of [null, ...lists.roles])
          for (const s of SPICES) {
            if (k++ % of !== shard) continue
            for (let i = 0; i < seeds; i++) yield { seed: `t4-${i}`, spice: s, inputs: { class: c, tier: t, flavour: f, role: r }, switches: switchesOn(modes, lists), workshop: choices(shop, ['free']) }
          }
}

/** The parts of a card that can be locked (the card schema's list), each with its value in the shape a lock takes. The
 *  speed, the size and the number of bodies are parts of their own, so the mobility and the body go without them. */
export function lockableParts(card) {
  const p = card.parts, m = p.mobility, A = p.armament
  return {
    class: p.class, tier: p.tier, flavour: p.flavour, name: card.text.name, roles: p.roles,
    mobility: { base: m.base, handling: m.handling, traits: m.traits }, speed: m.speed, body: { plan: p.body.plan }, size: p.body.size,
    primary: A.primary, secondary: A.secondary, conditional: A.conditional, armour: p.armour, sensors: p.sensors, crew: p.crew,
    signature: p.signature, abilities: p.abilities, modes: p.modes ?? [], resource: p.resource ?? null, on_death: p.on_death,
  }
}
// A value as text, for comparing: keys in one order, seats left out (a lock does not hold them).
const plain = x => JSON.stringify(x, (k, v) => (k === 'seat' ? undefined : v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map(n => [n, v[n]])) : v))

/** Random locks: each request of requestsT3 with seeds 't6-<i>', then, when it gave a card, the same inputs and spice on
 *  the seed 't6-<i>-locked' with 1 to 5 of that card's parts locked. crossCheck hands each roll's result back in. */
export function* requestsT6(lists, n, shard = 0, of = 1, from = 20261222) {
  const rnd = mulberry32(from)
  let i = 0
  for (const t3 of requestsT3(lists, n, from, ['free'])) {
    const draws = Array.from({ length: 6 }, rnd) // drawn for every request, so that a shard gives the same locks
    if (i++ % of !== shard) continue
    const q = { ...t3, seed: `t6-${i - 1}` }
    const r = yield q
    if (!r?.ok) continue
    const parts = Object.entries(lockableParts(r.card))
    const locks = {}
    for (let k = 0; k <= Math.floor(draws[0] * 5); k++) {
      const [name, value] = parts.splice(Math.floor(draws[k + 1] * parts.length), 1)[0]
      locks[name] = structuredClone(value)
    }
    yield { ...q, seed: `${q.seed}-locked`, locks }
  }
}

/** n random remixes, seeds 'remix-<i>': two or three sources, each a researched unit or, one time in three, a pattern.
 *  Half of the requests choose what some of the sources give, half have one input. What a source can give is the
 *  checker's reading, so a request that the generator calls wrong is a difference between the two. */
export function* requestsRemix(lists, n, shard = 0, of = 1, root = ROOT, from = 20261225) {
  const rnd = mulberry32(from)
  const pick = list => list[Math.floor(rnd() * list.length)]
  const check = loadCheckData(root)
  const usable = refs => refs.filter(ref => remixGives(check, ref).length > 0)
  const units = usable(check.units.map(u => `unit:${u.id}`))
  const switched = new Set(Object.values(check.rules.switches).flatMap(x => (Array.isArray(x) ? x : x.patterns ?? [])))
  const patterns = usable(Object.keys(check.patterns).filter(id => !switched.has(id)).map(id => `pattern:${id}`))
  for (let i = 0; i < n; i++) {
    const refs = new Set()
    const count = rnd() < 0.6 ? 2 : 3
    while (refs.size < count) refs.add(rnd() < 1 / 3 ? pick(patterns) : pick(units))
    const choose = rnd() < 0.5, taken = new Set()
    const remix = [...refs].map(ref => {
      const left = remixGives(check, ref).filter(g => !taken.has(g))
      if (!choose || rnd() < 0.4 || !left.length) return { from: ref }
      const gives = left.filter(() => rnd() < 0.5)
      if (!gives.length) gives.push(pick(left))
      for (const g of gives) if (g !== 'ability') taken.add(g)
      return { from: ref, gives }
    })
    const inputs = { class: null, tier: null, flavour: null, role: null }
    if (rnd() < 0.5) {
      const [name, list] = pick([['class', lists.classes], ['tier', lists.tiers], ['flavour', lists.flavours], ['role', lists.roles]])
      inputs[name] = pick(list)
    }
    const q = { seed: `remix-${i}`, spice: pick(SPICES), inputs, remix, workshop: choices(rnd, ['free']) }
    if (i % of === shard) yield q
  }
}

const keyOf = q => (q.locks ? `${q.seed}|${Object.keys(q.locks).join('+')}|` : '') + `${q.inputs.class ?? '*'}|${q.inputs.tier ?? '*'}|${q.inputs.flavour ?? '*'}|${q.inputs.role ?? '*'}|${q.spice}${(q.switches ?? []).map(s => `|${s}`).join('')}${(q.remix ?? []).map(s => `|${s.from}=${s.gives?.join('+') ?? ''}`).join('')}`

/**
 * Rolls every request and checks every card. A request generator gets each roll's result back (requestsT6 locks its
 * parts). Returns the counts, the unavailable combinations (each marked expected or not), the problems by rule code
 * with a few examples, and `ok`.
 */
export function crossCheck(requests, { root = ROOT, examples = 6, batch = 1000, progress } = {}) {
  const data = loadGeneratorData(root)
  const workshop = loadWorkshopData(root)
  const check = loadCheckData(root)
  const lists = inputLists(root)
  const ruledOut = q => q.inputs.class != null && q.inputs.role != null && lists.roleClasses[q.inputs.role] != null && !lists.roleClasses[q.inputs.role].includes(q.inputs.class)
  const out = { rolls: 0, cards: 0, lockedCards: 0, cardsWithProblems: 0, unavailable: {}, unexpectedUnavailable: 0, attempts: {}, byCode: {}, examples: {}, dataProblems: [...(check.dataProblems || [])] }
  const note = (code, q, p) => {
    out.byCode[code] = (out.byCode[code] || 0) + 1
    const ex = (out.examples[code] ||= [])
    if (ex.length < examples) ex.push({ request: q, path: p.path, message: p.message })
  }
  let pending = []
  const flush = () => {
    if (!pending.length) return
    const v = validateCards(pending.map(b => b.card), check)
    for (const e of v.dataErrors) if (!out.dataProblems.includes(e) && out.dataProblems.length < 20) out.dataProblems.push(e)
    pending.forEach((b, i) => {
      const ps = [...b.problems, ...v.problems[i]]
      if (ps.length) out.cardsWithProblems++
      for (const p of ps) note(p.code, b.request, p)
    })
    pending = []
  }
  const each = requests[Symbol.iterator]()
  let r
  for (let next = each.next(); !next.done; next = each.next(r)) {
    const q = next.value
    out.rolls++
    r = undefined
    try {
      r = forge(data, workshop, q, q.workshop ?? {})
      if (r.ok) r = { ...r, card: withBuild(r.card, r.build, q.workshop) }
    } catch (e) {
      note('THROW', q, { path: '/', message: String(e?.message ?? e) })
      continue
    }
    out.attempts[r.attempts] = (out.attempts[r.attempts] || 0) + 1
    if (!r.ok) {
      const expected = ruledOut(q) || (!!q.remix && r.attempts > 0) // sources that do not blend; 0: a wrong request
      const u = (out.unavailable[keyOf(q)] ||= { count: 0, expected, reason: r.reason, request: q })
      u.count++
      if (!expected) out.unexpectedUnavailable++
      continue
    }
    if (ruledOut(q)) note('T4', q, { path: '/', message: 'a card came out for inputs the word lists rule out' })
    out.cards++
    if (plain([...(r.card.switches ?? [])].sort()) !== plain([...(q.switches ?? [])].sort())) note('SWITCH', q, { path: '/switches', message: `the card names ${r.card.switches?.join(', ') ?? 'no switch'}` })
    if (q.locks) {
      out.lockedCards++
      const have = lockableParts(r.card)
      for (const [name, value] of Object.entries(q.locks)) if (plain(have[name]) !== plain(value)) note('LOCK', q, { path: `/${name}`, message: `the locked ${name} is ${plain(value)}, the card has ${plain(have[name])}` })
      if (plain([...r.card.locks].sort()) !== plain(Object.keys(q.locks).sort())) note('LOCK', q, { path: '/locks', message: `the card lists the locks ${r.card.locks.join(', ')}` })
    }
    pending.push({ request: q, card: r.card, problems: checkCard(r.card, check, { workshop: q.workshop ?? {}, remix: q.remix ?? null }) })
    if (pending.length >= batch) flush()
    if (progress && out.rolls % 5000 === 0) progress(out)
  }
  flush()
  out.ok = out.cards > 0 && out.cardsWithProblems === 0 && out.unexpectedUnavailable === 0 && !out.byCode.THROW && !out.byCode.T4 && !out.byCode.LOCK && !out.byCode.SWITCH && out.dataProblems.length === 0
  return out
}

const USAGE = ['t3 [--n 10000] [--out <file.json>]', 't4 [--seeds 20] [--shard <i>/<n>] [--out <file.json>]', 't6 [--n 1000] [--shard <i>/<n>] [--out <file.json>]', 'remix [--n 1000] [--shard <i>/<n>] [--out <file.json>]']
  .map((line, i) => `${i ? '      ' : 'Usage:'} node scripts/cross-check.mjs ${line}`).join('\n')
const OPTIONS = { t3: { n: '10000', out: null }, t4: { seeds: '20', shard: '0/1', out: null }, t6: { n: '1000', shard: '0/1', out: null }, remix: { n: '1000', shard: '0/1', out: null } }

/** Reads the command line: { mode, n, seeds, shard, of, out }, or { error } with one sentence. */
export function parseArgs(argv) {
  const [mode, ...rest] = argv
  if (!Object.hasOwn(OPTIONS, mode ?? '')) return { error: `Say which run: ${Object.keys(OPTIONS).join(', ')}.` }
  const opts = { ...OPTIONS[mode] }
  for (let i = 0; i < rest.length; i += 2) {
    const name = rest[i].startsWith('--') ? rest[i].slice(2) : ''
    if (!Object.hasOwn(opts, name)) return { error: `${mode} has no option ${rest[i]}; its options are ${Object.keys(opts).map(o => `--${o}`).join(', ')}.` }
    if (rest[i + 1] === undefined || rest[i + 1].startsWith('--')) return { error: `The option --${name} needs a value.` }
    opts[name] = rest[i + 1]
  }
  const out = { mode, out: opts.out }
  for (const name of ['n', 'seeds']) {
    if (!(name in opts)) continue
    if (!/^[1-9]\d*$/.test(opts[name])) return { error: `--${name} takes a whole number of 1 or more, not ${opts[name]}.` }
    out[name] = Number(opts[name])
  }
  if ('shard' in opts) {
    const m = /^(\d+)\/([1-9]\d*)$/.exec(opts.shard)
    if (!m || Number(m[1]) >= Number(m[2])) return { error: `--shard takes <i>/<n>, whole numbers with 0 <= i < n, not ${opts.shard}.` }
    out.shard = Number(m[1])
    out.of = Number(m[2])
  }
  return out
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const o = parseArgs(process.argv.slice(2))
  if (o.error) {
    console.log(`${o.error}\n${USAGE}`)
    process.exit(2)
  }
  const lists = inputLists()
  const requests = { t3: () => requestsT3(lists, o.n), t4: () => requestsT4(lists, o.seeds, o.shard, o.of), t6: () => requestsT6(lists, o.n, o.shard, o.of), remix: () => requestsRemix(lists, o.n, o.shard, o.of) }[o.mode]()
  const res = crossCheck(requests, { progress: x => console.error(`${x.rolls} rolls, ${x.cards} cards, ${x.cardsWithProblems} with problems`) })
  if (o.out) fs.writeFileSync(o.out, JSON.stringify({ mode: o.mode, ...res }, null, 1))
  const unavailable = Object.values(res.unavailable)
  console.log(`${o.mode}: ${res.rolls} rolls, ${res.cards} cards${res.lockedCards ? ` (${res.lockedCards} with locks)` : ''}, ${res.cardsWithProblems} with problems`)
  console.log(`unavailable: ${unavailable.reduce((n, u) => n + u.count, 0)} rolls in ${unavailable.length} combinations, ${res.unexpectedUnavailable} of them not ruled out by the data`)
  for (const u of unavailable.filter(x => !x.expected).slice(0, 5)) console.log(`  refused: ${u.reason}, for ${JSON.stringify(u.request)}`)
  for (const [code, n] of Object.entries(res.byCode)) console.log(`  ${code}: ${n}${res.examples[code]?.[0] ? `, for example ${JSON.stringify(res.examples[code][0].request)} ${res.examples[code][0].path}: ${res.examples[code][0].message}` : ''}`)
  for (const m of res.dataProblems) console.log(`  DATA ${m}`)
  if (!res.cards) console.log('  no card was checked')
  console.log(res.ok ? 'PASS' : 'FAIL')
  process.exitCode = res.ok ? 0 : 1
}
