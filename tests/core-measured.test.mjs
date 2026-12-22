// The odds and counts of the rules file, measured on rolled cards (sections 2, 4 and 7 of docs/generator-rules.md), and
// the rules a sweep of random cards does not show: a locked name, the name check, the dice of one part (T2) and the
// number of attempts (G7).
//
// How an odd is measured. The trace of a roll says which values a part was drawn from; what each of them should weigh
// comes from the data here, not from the trace. Draw by draw that gives how often a value should come up, and how far
// chance may move the total (four standard deviations). Each test also works out what the total would be if the rule
// were not followed, and fails when the sample is too small to tell the two apart.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { loadGeneratorData } from '../scripts/lib/generator-data.mjs'
import { indexOf } from '../src/core/data.ts'
import { roll } from '../src/core/roll.ts'
import { inspirationOf } from '../src/core/text.ts'

const data = loadGeneratorData()
const ix = indexOf(data)
const { counts, defaults, cooldowns, attempts } = data.rules
const termsOf = list => data.vocab[list].terms
const term = (list, id) => termsOf(list).find(t => t.id === id)
const pattern = id => data.patterns.find(p => p.id === id)
const entry = (r, field) => r.trace.find(e => e.field === field)

// ---------------------------------------------------------------- the sample
// A third of the rolls ask for a role whose sight is boosted, a third for one that may be unarmed, the rest are open.
// From spice 4 every rarity is offered, so a count is seldom cut short because nothing fits (G16).
// After those, a further run for the roles that may be unarmed, because the count of unarmed cards needs the most rolls.
const SPICES = [2, 4, 5], MIXED = 630, ALL_ROLLS = 960
const sample = []
for (let i = 0; i < ALL_ROLLS; i++) {
  const roles = i < MIXED ? [counts.sight_boost.roles, defaults.unarmed.primary_roles, null][i % 3] : defaults.unarmed.primary_roles
  const r = roll(data, { seed: `measured-${i}`, spice: i < MIXED ? SPICES[Math.floor(i / 3) % 3] : 5, inputs: { role: roles?.[Math.floor(i / 9) % roles.length] ?? null } })
  assert.ok(r.ok, r.reason)
  sample.push(r)
}
const highSpice = sample.filter(r => r.card.spice >= 4)

// ---------------------------------------------------------------- the measure
/** Adds up draws: `weights` is value -> weight as the data gives them, `got` the value that came up. */
function measure() {
  const m = { n: 0, seen: 0, mean: 0, variance: 0, without: 0 }
  m.add = (weights, got, { value = Number, without } = {}) => {
    const all = [...weights].filter(([, w]) => w > 0)
    const total = all.reduce((s, [, w]) => s + w, 0)
    const mean = all.reduce((s, [v, w]) => s + value(v) * w, 0) / total
    m.n++
    m.seen += value(got)
    m.mean += mean
    m.variance += all.reduce((s, [v, w]) => s + (value(v) - mean) ** 2 * w, 0) / total
    m.without += without ?? all.reduce((s, [v]) => s + value(v), 0) / all.length
  }
  /** What came up is what the data says, within chance (and `slack`, a share of the draws, for draws a rule bends). */
  m.check = (what, { atLeast = 100, slack = 0 } = {}) => {
    const limit = 4 * Math.sqrt(m.variance) + slack * m.n
    const show = x => (x / m.n).toFixed(3)
    assert.ok(m.n >= atLeast, `${what}: only ${m.n} draws`)
    // one and a half times: with the rule broken, the count then falls outside the limit in all but 1 of 40 samples
    assert.ok(Math.abs(m.without - m.mean) > 1.5 * limit, `${what}: ${m.n} draws are too few to tell ${show(m.mean)} from ${show(m.without)}, without the rule`)
    assert.ok(Math.abs(m.seen - m.mean) <= limit, `${what}: ${show(m.seen)} a draw in ${m.n} draws; the data gives ${show(m.mean)}, give or take ${show(limit)} (${show(m.without)} without the rule)`)
  }
  return m
}
const is = id => ({ value: v => Number(v === id) })
const byIndex = list => list.map((w, i) => [i, w])

describe('the odds of section 7, measured', () => {
  it('sight: the weights of counts.sight, long sight three times as likely for a scout and a marksman', () => {
    const { band, times, roles } = counts.sight_boost
    const boosted = measure(), others = measure()
    for (const r of sample) {
      const e = entry(r, 'sensors.sight')
      if (e.how !== 'rolled') continue
      const plain = e.options.map(o => [o.id, counts.sight[o.id]])
      if (!roles.includes(r.card.parts.roles.primary)) {
        others.add(plain, e.value, is(band))
        continue
      }
      const share = plain.find(([id]) => id === band)?.[1] / plain.reduce((s, [, w]) => s + w, 0)
      boosted.add(plain.map(([id, w]) => [id, id === band ? w * times : w]), e.value, { ...is(band), without: share })
    }
    boosted.check('long sight for the boosted roles')
    others.check('long sight for the other roles')
  })

  it('availability: the weights of counts.availability, each from its spice and tier', () => {
    const m = measure()
    for (const r of sample) {
      const e = entry(r, 'availability')
      m.add(e.options.map(o => [o.id, counts.availability[o.id].weight]), e.value, is('open'))
    }
    m.check('open availability')
  })

  it('unarmed: 1 in 3 for the roles and the signature categories the data names', () => {
    const { primary_roles: roles, signature_categories: categories, one_in: n } = defaults.unarmed
    const m = measure()
    for (const r of sample) {
      const p = r.card.parts, e = entry(r, 'armament.primary')
      if (!roles.includes(p.roles.primary) || !categories.includes(pattern(p.signature.pattern).category)) {
        assert.notEqual(p.armament.primary, null, r.card.seed)
        continue
      }
      if (e.draw === undefined) continue // an adaptive weapon: there is nothing to draw
      // The note says that a need asks for the weapon although the dice said none. Only cards with that throw carry it, so
      // leaving them out would bend the count: the throw is counted, and must decide wherever there is no note.
      assert.equal(p.armament.primary === null, e.draw === 0 && !e.note, r.card.seed)
      m.add([[1, 1], [0, n - 1]], Number(e.draw === 0), { without: 1 / 2 })
    }
    m.check('an unarmed card')
  })

  it('a secondary weapon: 1 in 2 where the keys leave room and no gunner seat asks for it', () => {
    const { one_in: n, always_with: seat } = defaults.secondary_weapon
    const drawn = measure()
    let always = 0
    for (const r of sample) {
      const p = r.card.parts, e = entry(r, 'armament.secondary')
      if (term('crew-models', p.crew.model).seats?.includes(seat)) {
        always++
        assert.ok(p.armament.secondary, r.card.seed)
      } else if (e.how === 'rolled' && !e.note) drawn.add([[1, 1], [0, n - 1]], Number(p.armament.secondary !== null), { without: 0 })
    }
    drawn.check('a secondary weapon')
    assert.ok(always > 50, `${always} cards with a gunner`)
  })

  it('on death: nothing is left four times out of five', () => {
    const m = measure()
    const { who_gets_out: who, never_together: never } = defaults.on_death
    for (const r of highSpice) {
      const e = entry(r, 'on_death')
      if (e.how !== 'rolled' || never.some(pair => pair.includes(e.value[0]))) continue
      m.add(byIndex(counts.on_death), e.value.filter(x => !who.includes(x)).length)
    }
    m.check('a "what is left" outcome', { slack: 0.01 })
  })

  it('passenger seats: every number from the needed minimum to the cap, equally likely', () => {
    const m = measure()
    for (const r of sample) {
      const e = entry(r, 'crew.passengers')
      if (!e.options || e.options.length < 2) continue
      const seats = e.options.map(o => Number(o.id))
      assert.equal(Math.max(...seats), defaults.passengers.caps[r.card.parts.body.size], r.card.seed)
      m.add(seats.map(n => [n, 1]), r.card.parts.crew.passengers.seats, { without: Math.min(...seats) })
    }
    m.check('passenger seats', { atLeast: 50 })
  })
})

describe('the counts of parts, measured', () => {
  // There are few mobility traits without a key, and most fit few cards, so only cards that two of them fit are counted.
  const freeTraits = termsOf('mobility-traits').filter(t => !t.source_only && !t.uses_key)
  const partOf = { mobility: p => p.mobility.base, sizes: p => p.body.size }
  for (const t of freeTraits) for (const k of Object.keys({ ...t.allowed, ...t.excluded })) assert.ok(partOf[k], `${t.id} reads ${k}: add it to partOf`)
  const fitsTwo = p => freeTraits.filter(t => (!t.classes || t.classes.includes(p.class)) && Object.entries(t.allowed ?? {}).every(([k, ids]) => ids.includes(partOf[k](p))) && !Object.entries(t.excluded ?? {}).some(([k, ids]) => ids.includes(partOf[k](p)))).length > 1
  // Parts a pattern or a role needs are set before the count is filled up, so only lists without such parts are counted.
  const cases = [
    ['mobility traits', counts.mobility_traits, r => (fitsTwo(r.card.parts) ? [['mobility.traits', r.card.parts.mobility.traits]] : [])],
    ['armour models', counts.armour_models, r => [['armour.models', r.card.parts.armour.models]]],
    ['sensor traits', counts.sensor_traits, r => [['sensors.traits', r.card.parts.sensors.traits]]],
    ['weapon traits', counts.weapon_traits, r => ['primary', 'secondary'].map(s => [`armament.${s}.traits`, r.card.parts.armament[s]?.traits])],
    ['secondary roles', counts.secondary_roles, r => [['roles.secondary', r.card.parts.roles.secondary]]],
  ]
  for (const [what, weights, lists] of cases) {
    it(`${what}: the weights ${weights.join(', ')} for ${weights.map((_, i) => i).join(', ')} of them`, () => {
      const m = measure()
      const came = new Set()
      for (const r of highSpice) for (const [field, have] of lists(r)) {
        if (!have || entry(r, field)?.how !== 'rolled') continue
        came.add(have.length)
        m.add(byIndex(weights), have.length)
      }
      m.check(what, { atLeast: 80, slack: 0.01 })
      assert.deepEqual([...came].sort(), byIndex(weights).filter(([, w]) => w > 0).map(([i]) => i), 'every count comes up')
    })
  }
})

describe('the odds of sections 4 and 7 on one ability and one weapon, measured', () => {
  const abilitiesOf = r => [['signature', r.card.parts.signature], ...r.card.parts.abilities.map((a, i) => [`abilities.${i}`, a])]
  const hardControl = a => data.rules.hard_control.entries.some(e => e.pattern === a.pattern && (e.variants === 'all' ? !(e.except ?? []).includes(a.variant) : e.variants?.includes(a.variant)))

  it('A4: the cooldown of an active ability: medium twice as likely as short and as long', () => {
    const m = measure()
    for (const r of sample) for (const [at, a] of abilitiesOf(r)) {
      if (a.kind !== 'active' || hardControl(a)) continue
      assert.deepEqual(entry(r, `${at}.cooldown`).options.map(o => o.id), Object.keys(cooldowns.active).filter(k => cooldowns.active[k] > 0))
      m.add(Object.entries(cooldowns.active), a.cooldown, is('medium'))
    }
    m.check('a medium cooldown')
  })

  it('A3: the kinds of a variant are equally likely', () => {
    const m = measure()
    for (const r of sample) for (const [at, a] of abilitiesOf(r)) {
      const options = entry(r, `${at}.kind`)?.options
      if (!options || options.length < 2) continue
      m.add(options.map(o => [o.id, 1]), a.kind, { ...is(options[0].id), without: 1 })
    }
    m.check('the first kind of a variant')
  })

  it("G12: a family's own mount is three times as likely as another the body allows, by the mounts' rarity", () => {
    const m = measure()
    for (const r of sample) {
      const flavour = term('faction-flavours', r.card.parts.flavour)
      for (const s of ['primary', 'secondary']) {
        const w = r.card.parts.armament[s], e = entry(r, `armament.${s}.mount`)
        const own = w && term('weapon-families', w.family).default_aim
        // a flavour that favours or avoids a mount changes its odds; that is measured nowhere here
        if (!own || e?.how !== 'rolled' || e.options.length < 2 || !e.options.some(o => o.id === own)) continue
        if (e.options.some(o => [flavour.favoured, flavour.avoided].some(x => x?.['aim-models']?.includes(o.id)))) continue
        const rarity = id => term('rarity', term('aim-models', id).rarity ?? defaults.default_rarity).weights[r.card.spice - 1]
        const plain = e.options.map(o => [o.id, rarity(o.id)])
        const share = rarity(own) / plain.reduce((sum, [, x]) => sum + x, 0)
        m.add(plain.map(([id, x]) => [id, id === own ? x * defaults.weapon_default_weight : x]), w.mount, { ...is(own), without: share })
      }
    }
    m.check("the family's own mount")
  })

  it("section 11: the source units a card names are picked among all of its signature's, not the first ones", () => {
    const max = data.texts.templates.inspiration.max
    for (const r of sample) assert.equal(r.card.inspiration.source_units.length, Math.min(max, pattern(r.card.parts.signature.pattern).source_units?.length ?? 0), r.card.seed)
    const m = measure()
    const many = data.patterns.filter(p => (p.source_units ?? []).length > max)
    for (let i = 0; i < 400; i++) {
      const p = many[i % many.length]
      const { source_units: units } = inspirationOf(ix, { seed: `units-${i}`, attempt: 1, parts: { signature: { pattern: p.id }, abilities: [] } })
      m.add([[1, max], [0, p.source_units.length - max]], Number(units.includes(p.source_units[0])), { without: 1 })
    }
    m.check("the first of a pattern's source units")
  })
})

describe('a locked name, and the name check (T-a)', () => {
  it('a locked name stands on the card, on its own seed and on another, and nothing else moves (T2)', () => {
    let compared = 0
    for (let i = 0; i < 12; i++) {
      const request = { seed: `name-${i}`, spice: 1 + (i % 5) }
      const free = roll(data, request), locked = roll(data, { ...request, locks: { name: 'Quickbrick 5' } })
      assert.ok(free.ok && locked.ok)
      assert.equal(locked.card.text.name, 'Quickbrick 5')
      assert.deepEqual(locked.card.locks, ['name'])
      if (free.attempts !== locked.attempts) continue
      compared++
      assert.deepEqual(locked.card.parts, free.card.parts, request.seed)
    }
    assert.ok(compared >= 10, `${compared} compared`)
  })

  it('a locked name that is a real name, or holds a word of one, is refused, and the reason says so', () => {
    const unit = data.realNames.units.find(n => /^\w{5,}$/.test(n))
    const d = { ...data, rules: { ...data.rules, attempts: 3 } } // no dice can help, so three attempts will do
    for (const name of [unit, unit.toUpperCase(), `${unit} Mark 5`]) {
      const r = roll(d, { seed: 'real-name', spice: 3, locks: { name } })
      assert.equal(r.ok, false, `accepted: ${name}`)
      assert.match(r.reason, /real name/)
    }
  })

  // The data with some of our own name words made words of real units.
  const withUnits = names => ({ ...data, realNames: { ...data.realNames, units: [...data.realNames.units, ...names] } })

  it('a word of a real name is never rolled into a name: with half the words taken, only the other half comes up', () => {
    const words = data.names.soviet.words.noun
    const taken = words.filter((_, i) => i % 2), free = words.filter((_, i) => !(i % 2))
    const on = d => {
      const seen = new Set()
      for (let i = 0; i < 16; i++) {
        const r = roll(d, { seed: `names-${i}`, spice: 3, inputs: { flavour: 'soviet' } })
        assert.ok(r.ok, r.reason)
        for (const w of [...r.card.text.name.split(/[^A-Za-z]+/), r.card.text.signature.name.split(' ')[0]]) if (words.includes(w)) seen.add(w)
      }
      return seen
    }
    assert.ok([...on(data)].some(w => taken.includes(w)), 'without the change these words do come up')
    const seen = [...on(withUnits(taken))]
    assert.ok(seen.length > 3)
    assert.deepEqual(seen.filter(w => !free.includes(w)), [])
  })

  it('G7: a card is refused only after as many attempts as the rules file says', () => {
    // Every name word taken: no attempt can end with a name, whatever its dice.
    const d = withUnits(data.names.soviet.words.noun)
    const none = roll(d, { seed: 'attempts', spice: 1, inputs: { flavour: 'soviet' } })
    assert.deepEqual([none.ok, none.attempts], [false, attempts], none.reason)
    assert.equal(attempts, 200, 'the number the sheet gives')
    const few = roll({ ...d, rules: { ...d.rules, attempts: 7 } }, { seed: 'attempts', spice: 1, inputs: { flavour: 'soviet' } })
    assert.deepEqual([few.ok, few.attempts], [false, 7], few.reason)
  })
})

describe('T2: the dice of a part are its own', () => {
  it("a lock never moves another part's dice: where a part is drawn from the same values, the same dice fall", () => {
    // The class, the tier and the role change what the later parts are drawn from; where a part's values stay the same,
    // so must its draw. Every field of the trace is compared, the sight among them.
    const compared = {}
    const roles = ['assault', 'siege', 'raider', 'anti-armour']
    for (let i = 0; i < 36; i++) {
      const request = { seed: `dice-${i}`, spice: 5 }
      const free = roll(data, request)
      const p = free.card.parts
      const locks = [{ class: p.class === 'vehicle' ? 'walker' : 'vehicle' }, { tier: p.tier === 't2' ? 't3' : 't2' }, { roles: { primary: roles.find(x => x !== p.roles.primary), secondary: [] } }][i % 3]
      const other = roll(data, { ...request, locks })
      if (!other.ok || other.attempts !== free.attempts) continue
      for (const e of other.trace) {
        const f = entry(free, e.field)
        if (e.draw === undefined || f?.draw === undefined || e.how !== f.how || !e.options || JSON.stringify(e.options) !== JSON.stringify(f.options)) continue
        if (e.note?.startsWith('drawn again')) continue // the lock rules out the value the dice gave (section 18)
        compared[e.field] = (compared[e.field] ?? 0) + 1
        assert.equal(e.draw, f.draw, `dice-${i}, ${Object.keys(locks)} locked: ${e.field}`)
      }
    }
    for (const field of ['sensors.sight', 'availability', 'flavour']) assert.ok(compared[field] >= 15, `${field}: ${compared[field] ?? 0} compared`)
    assert.ok(Object.keys(compared).length >= 10, Object.keys(compared).join(', '))
  })
})
