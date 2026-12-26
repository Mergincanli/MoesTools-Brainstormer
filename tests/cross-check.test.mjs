// A small slice of the cross-check (T3 and T4 of docs/generator-rules.md, and random locks) on every test run: cards
// rolled by the generator must pass the separate rolled-card checker and the validator's card rules. The full runs are
// `npm run cross-check -- t3` (10,000 rolls), `npm run cross-check -- t4` (every combination of inputs) and
// `npm run cross-check -- t6` (parts of a rolled card locked).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { crossCheck, inputLists, lockableParts, parseArgs, requestsT3, requestsT4, requestsT6 } from '../scripts/cross-check.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SCRIPT = path.join(ROOT, 'scripts', 'cross-check.mjs')

const lists = inputLists()
const show = res => JSON.stringify({ byCode: res.byCode, examples: Object.fromEntries(Object.entries(res.examples).map(([k, v]) => [k, v.slice(0, 2)])), dataProblems: res.dataProblems }, null, 1)

test('the input lists are the ones the rule sheet counts (6 classes, 3 tiers, 3 flavours, 16 roles)', () => {
  assert.deepEqual([lists.classes.length, lists.tiers.length, lists.flavours.length, lists.roles.length], [6, 3, 3, 16])
})

test('about half of the requests have the switch on (A13)', () => {
  for (const requests of [requestsT3(lists, 200), requestsT4(lists, 1)]) {
    const all = [...requests], on = all.filter(q => q.switches.includes('leader')).length
    assert.ok(on > all.length * 0.35 && on < all.length * 0.65, `${on} of ${all.length}`)
  }
})

test('T3, a slice: 300 random rolls, every card passes the separate checker and the validator', () => {
  const res = crossCheck(requestsT3(lists, 300))
  assert.equal(res.rolls, 300)
  assert.ok(res.cards >= 280, `${res.cards} cards`)
  assert.equal(res.ok, true, show(res))
})

test('T4, a slice: every class with every role, one seed each, and only what the word lists rule out is unavailable', () => {
  const requests = []
  for (const q of requestsT4(lists, 1)) if (q.inputs.class && q.inputs.role && !q.inputs.tier && !q.inputs.flavour && q.spice === 3) requests.push(q)
  assert.equal(requests.length, 6 * 16)
  const res = crossCheck(requests)
  assert.equal(res.ok, true, show(res))
  const unavailable = Object.entries(res.unavailable)
  assert.ok(unavailable.length > 0 && unavailable.every(([, u]) => u.expected), JSON.stringify(unavailable))
  assert.deepEqual(unavailable.map(([k]) => k.split('|').slice(0, 4).join('|')).sort(), ['drone|*|*|transport', 'infantry|*|*|transport'])
})

let t6 // the slice of random locks, rolled once for the two tests below
const slice = () => (t6 ??= crossCheck(requestsT6(lists, 60)))

test('locks, a slice: 60 cards, each rolled again with 1 to 5 of its parts locked: none refused, every locked part kept', () => {
  const res = slice()
  assert.equal(res.unexpectedUnavailable, 0, JSON.stringify(res.unavailable))
  assert.ok(res.lockedCards >= 55, `${res.lockedCards} cards with locks`)
  assert.equal(res.byCode.LOCK, undefined, show(res))
})

// needs the lock fixes: a locked weapon can still sit on the wrong seat, or stand without the ability it needs
test('locks, the same slice: every card passes the separate checker and the validator', () => {
  assert.equal(slice().ok, true, show(slice()))
})

test('the requests with locks: 1 to 5 different parts of the first card, and a shard asks for the same as the whole run', () => {
  const run = (...args) => {
    const out = [], g = requestsT6(lists, ...args)
    // a stand-in for the roll: every request gives the same card
    for (let next = g.next(); !next.done; next = g.next({ ok: true, card })) out.push(next.value)
    return out
  }
  const seat = { seat: 'driver' }
  const card = { text: { name: 'A name' }, parts: { mobility: { base: 'tracks', handling: 'pivot', traits: [], speed: 'slow' }, body: { plan: 'hull-turret', size: 'medium', count: 1 }, armament: { primary: seat, secondary: null, conditional: [] } } }
  const whole = run(200)
  assert.equal(whole.length, 400)
  const locked = whole.filter(q => q.locks)
  assert.equal(locked.length, 200)
  const counts = new Set(locked.map(q => Object.keys(q.locks).length))
  assert.deepEqual([...counts].sort(), [1, 2, 3, 4, 5])
  assert.deepEqual(new Set(locked.flatMap(q => Object.keys(q.locks))), new Set(Object.keys(lockableParts(card))), 'every part is locked now and then')
  const shards = [0, 1, 2].flatMap(i => run(200, i, 3))
  const bySeed = list => Object.fromEntries(list.map(q => [q.seed, q]))
  assert.deepEqual(bySeed(shards), bySeed(whole))
})

test('the parts that can be locked are the ones the card schema lists', () => {
  const card = { text: {}, parts: { mobility: {}, body: {}, armament: {} } }
  const inSchema = JSON.parse(fs.readFileSync(path.join(ROOT, 'schemas', 'concept-card.schema.json'), 'utf8')).$defs.lockable.enum
  assert.deepEqual(Object.keys(lockableParts(card)).sort(), [...inSchema].sort())
})

test('a run that checked no card is not a pass', () => {
  assert.equal(crossCheck([]).ok, false)
  // role transport is ruled out for infantry, so nothing is wrong, and nothing was checked either
  const res = crossCheck([{ seed: 'none', spice: 1, inputs: { class: 'infantry', tier: null, flavour: null, role: 'transport' } }])
  assert.deepEqual([res.cards, res.unexpectedUnavailable, res.ok], [0, 0, false])
})

test('the command line: defaults, options, and what is refused', () => {
  assert.deepEqual(parseArgs(['t3']), { mode: 't3', out: null, n: 10000 })
  assert.deepEqual(parseArgs(['t4', '--seeds', '3', '--shard', '1/4', '--out', 'x.json']), { mode: 't4', out: 'x.json', seeds: 3, shard: 1, of: 4 })
  assert.deepEqual(parseArgs(['t6', '--n', '50']), { mode: 't6', out: null, n: 50, shard: 0, of: 1 })
  assert.deepEqual(parseArgs(['remix', '--n', '50', '--shard', '1/2']), { mode: 'remix', out: null, n: 50, shard: 1, of: 2 })
  const refused = [[], ['t5'], ['remix', '--seeds', '2'], ['constructor'], ['t3', '--n', '0'], ['t3', '--n', 'abc'], ['t3', '--n', '-5'], ['t3', '--n', '1.5'], ['t3', '--n'], ['t3', '--n', '--out'], ['t3', '--seeds', '2'], ['t3', '10'], ['t4', '--shard', '4/4'], ['t4', '--shard', '2'], ['t4', '--shard', '0/0'], ['t4', '--n', '9']]
  for (const argv of refused) assert.ok(parseArgs(argv).error, `accepted: ${argv.join(' ')}`)
  const r = spawnSync(process.execPath, [SCRIPT, 't3', '--n', 'abc'], { encoding: 'utf8' })
  assert.equal(r.status, 2, r.stdout + r.stderr)
  assert.match(r.stdout, /--n takes a whole number/)
})
