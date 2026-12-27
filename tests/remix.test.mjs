// Remix (rule sheet, section 20; src/core/remix.ts): two or three researched units or patterns blended into one card.
// What each source gives is on the card, a request gives the same card again, and the separate checker
// (scripts/check-cards.mjs) passes the cards and finds what is planted in them. The bulk run is
// `npm run cross-check -- remix`.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { checkCard, loadCheckData, remixGives } from '../scripts/check-cards.mjs'
import { crossCheck, inputLists, lockableParts, requestsRemix } from '../scripts/cross-check.mjs'
import { loadGeneratorData } from '../scripts/lib/generator-data.mjs'
import { run } from '../scripts/roll.mjs'
import { indexOf } from '../src/core/data.ts'
import { canGive } from '../src/core/remix.ts'
import { roll } from '../src/core/roll.ts'

const data = loadGeneratorData(), check = loadCheckData()
const ZERGLING = 'unit:sc2.zerg.zergling', REAPER = 'unit:sc2.terran.reaper', CRUISER = 'unit:sc2.terran.battlecruiser', KIROV = 'unit:ra3.soviet.kirov-airship'
const ask = (seed, remix, more = {}) => roll(data, { seed, spice: 3, inputs: {}, remix, ...more })
const sources = (...refs) => refs.map(from => ({ from }))
const card = (...args) => { const r = ask(...args); assert.ok(r.ok, r.reason); return r.card }
const codes = (c, options) => checkCard(c, check, options).map(p => p.code)
const seeds = n => Array.from({ length: n }, (_, i) => `r-${i}`)

describe('a remix', () => {
  it('the same request gives the same card, and another seed another one', () => {
    const remix = sources(ZERGLING, REAPER)
    assert.deepEqual(card('same', remix), card('same', remix))
    assert.notDeepEqual(card('same', remix).parts, card('other', remix).parts)
  })

  it('the card names its sources and what each gave, and that is enough to ask for it again (I2, RM6)', () => {
    for (const remix of [sources(ZERGLING, REAPER, 'pattern:mark-target'), [{ from: ZERGLING, gives: ['body'] }, { from: REAPER }]]) {
      const c = card('again', remix)
      assert.deepEqual(c.inspiration.remix_of, remix.map(s => s.from))
      assert.deepEqual(c.inspiration.remix_parts.map(p => p.chosen === true), remix.map(s => s.gives !== undefined))
      assert.deepEqual(card('again', c.inspiration.remix_parts.map(p => ({ from: p.from, ...(p.chosen ? { gives: p.gives } : {}) }))), c)
    }
  })

  it('it counts for the id of the card, and a request without one keeps its id', () => {
    const plain = roll(data, { seed: 'id', spice: 3, inputs: {} }).card
    assert.equal(roll(data, { seed: 'id', spice: 3, inputs: {}, remix: undefined }).card.id, plain.id)
    assert.equal(plain.inspiration.remix_of, undefined)
    assert.equal(plain.inspiration.remix_parts, undefined)
    const ids = [sources(ZERGLING, REAPER), sources(REAPER, ZERGLING), [{ from: ZERGLING, gives: ['body'] }, { from: REAPER }]].map(r => card('id', r).id)
    assert.equal(new Set([plain.id, ...ids]).size, 4)
  })

  it('what the sources give is on the card, and each of them gives something (RM3)', () => {
    for (const seed of seeds(30)) {
      const p = card(seed, sources(ZERGLING, KIROV)), of = p.inspiration.remix_parts
      assert.ok(of.every(x => x.gives.length > 0))
      for (const { from, gives } of of) {
        const u = data.units[from.slice(5)]
        if (gives.includes('body')) assert.deepEqual([p.parts.class, p.parts.mobility.base, p.parts.body.plan], [u.class, u.mobility.base, u.body.plan])
        if (gives.includes('weapon')) assert.ok(u.weapons.some(w => w.family === p.parts.armament.primary.family))
        if (gives.includes('ability')) assert.ok([p.parts.signature, ...p.parts.abilities].some(a => u.patterns.includes(a.pattern)))
      }
    }
  })

  it('the dice deal the sources out in more than one way, and the fullest way comes first (RM5)', () => {
    const deals = seeds(40).map(s => card(s, sources(ZERGLING, REAPER)).inspiration.remix_parts)
    assert.ok(new Set(deals.map(d => JSON.stringify(d.map(p => p.gives)))).size >= 3)
    const full = deals.filter(d => new Set(d.flatMap(p => p.gives)).size === 3).length
    assert.ok(full >= 36, `${full} of 40 have a body, a weapon and an ability from the sources`)
  })

  it('what the caller chooses is given, no more and no less', () => {
    for (const seed of seeds(12)) {
      const c = card(seed, [{ from: ZERGLING, gives: ['weapon'] }, { from: REAPER, gives: ['body', 'ability'] }])
      assert.deepEqual(c.inspiration.remix_parts, [{ from: ZERGLING, gives: ['weapon'], chosen: true }, { from: REAPER, gives: ['body', 'ability'], chosen: true }])
      assert.equal(c.parts.armament.primary.family, data.units[ZERGLING.slice(5)].weapons[0].family)
    }
  })

  it('at spice 1 a source still gives what is rare (RM3)', () => {
    const rare = data.patterns.filter(p => p.generator?.rarity === 'rare' && canGive(indexOf(data), `pattern:${p.id}`).length && !Object.values(data.rules.switches).some(s => JSON.stringify(s).includes(`"${p.id}"`))).slice(0, 8)
    let held = 0
    for (const p of rare) {
      const r = ask('rare', sources(ZERGLING, `pattern:${p.id}`), { spice: 1 })
      if (!r.ok) continue
      held++
      assert.ok([r.card.parts.signature, ...r.card.parts.abilities].some(a => a.pattern === p.id), p.id)
      assert.deepEqual(codes(r.card), [], p.id)
    }
    assert.ok(held >= rare.length * 0.6, `${held} of ${rare.length}`)
  })

  it('the rest of the sources is favoured (RM4)', () => {
    const flat = { ...data, rules: { ...data.rules, defaults: { ...data.rules.defaults, remix: { ...data.rules.defaults.remix, favoured_times: 1 } } } }
    const own = d => seeds(120).filter(seed => {
      const r = roll(d, { seed, spice: 3, inputs: {}, remix: [{ from: ZERGLING, gives: ['body'] }, { from: REAPER, gives: ['weapon'] }] })
      return r.ok && r.card.parts.armour.class === data.units[ZERGLING.slice(5)].armour.class // an uncommon value: its speed, medium, is the usual one, so it shows little
    }).length
    const [favoured, usual] = [own(data), own(flat)]
    assert.ok(favoured > usual * 1.2, `${favoured} against ${usual} of 120 cards have the armour of the first unit`)
  })

  it('a lock on a value of its own changes nothing else (T2)', () => {
    // a card of the first attempt: a lock can make an attempt pass that failed before it (G7)
    const remix = sources(KIROV, REAPER, 'pattern:raise-shield')
    const first = seeds(20).filter(seed => ask(seed, remix).attempts === 1).slice(0, 10)
    assert.equal(first.length, 10)
    for (const seed of first) {
      const c = card(seed, remix)
      const parts = lockableParts(c)
      for (const name of ['class', 'size', 'signature', 'primary', 'armour', 'crew', 'abilities']) {
        const locked = card(seed, remix, { locks: { [name]: structuredClone(parts[name]) } })
        assert.deepEqual({ ...locked.parts }, { ...c.parts }, `${seed} ${name}`)
        assert.deepEqual(locked.inspiration, c.inspiration, `${seed} ${name}`)
      }
    }
  })

  it('an input or a lock wins: the class asked for is the class, and another source gives the body or none does (RM6)', () => {
    for (const seed of seeds(10)) {
      const c = card(seed, sources(ZERGLING, KIROV), { inputs: { class: 'walker' } })
      assert.equal(c.parts.class, 'walker')
      assert.ok(!c.inspiration.remix_parts.some(p => p.gives.includes('body')))
      const locked = card(seed, sources(ZERGLING, KIROV), { locks: { class: 'infantry' } })
      assert.equal(locked.parts.class, 'infantry')
    }
  })
})

describe('a remix that cannot be', () => {
  it('sources that do not go together: the reason names what each had to give', () => {
    const r = ask('no', [{ from: CRUISER, gives: ['body'] }, { from: 'pattern:burrow' }])
    assert.equal(r.ok, false)
    assert.ok(r.attempts > 0)
    assert.match(r.reason, /do not blend into one card: no unit can have the body from unit:sc2\.terran\.battlecruiser and an ability from pattern:burrow together/)
    assert.ok(!r.reason.includes('remix:'))
  })

  it('three units without an ability to give: there are only a body and a main weapon to deal out', () => {
    const poor = Object.keys(data.units).filter(id => canGive(indexOf(data), `unit:${id}`).join() === 'body,weapon').slice(0, 3).map(id => `unit:${id}`)
    assert.equal(poor.length, 3)
    const r = ask('poor', sources(...poor))
    assert.equal(r.ok, false)
    assert.match(r.reason, /have no ability to give/)
  })

  const wrong = [
    ['one source', sources(ZERGLING), /2 or 3 sources/],
    ['four sources', sources(ZERGLING, REAPER, KIROV, CRUISER), /2 or 3 sources/],
    ['no list', 'unit:x', /2 or 3 sources/],
    ['a source twice', sources(ZERGLING, ZERGLING), /has unit:sc2\.zerg\.zergling twice/],
    ['another kind of link', sources(ZERGLING, 'class:walker'), /is unit:<id> or pattern:<id>/],
    ['an unknown unit', sources(ZERGLING, 'unit:sc2.zerg.nobody'), /no researched unit sc2\.zerg\.nobody/],
    ['a name every object has', sources(ZERGLING, 'unit:constructor'), /no researched unit constructor/],
    ['an unknown pattern', sources(ZERGLING, 'pattern:nothing'), /no pattern nothing/],
    ['a body from a pattern', [{ from: ZERGLING }, { from: 'pattern:burrow', gives: ['body'] }], /the body cannot come from pattern:burrow: it is an ability/],
    ['two bodies', [{ from: ZERGLING, gives: ['body'] }, { from: REAPER, gives: ['body'] }], /two sources cannot both give the body/],
    ['nothing given', [{ from: ZERGLING, gives: [] }, { from: REAPER }], /one or more of body, weapon, ability/],
    ['something else given', [{ from: ZERGLING, gives: ['speed'] }, { from: REAPER }], /one or more of body, weapon, ability/],
  ]
  for (const [name, remix, reason] of wrong) {
    it(`a wrong request: ${name}`, () => {
      const r = ask('wrong', remix)
      assert.deepEqual([r.ok, r.attempts], [false, 0])
      assert.match(r.reason, reason)
    })
  }

  it('a pattern of a switch needs that switch (A13)', () => {
    const [[name, s]] = Object.entries(data.rules.switches)
    const id = (Array.isArray(s) ? s : s.patterns)[0]
    assert.match(ask('switch', sources(ZERGLING, `pattern:${id}`)).reason, /needs the switch/)
    const on = ask('switch', sources(ZERGLING, `pattern:${id}`), { switches: [name] })
    assert.ok(on.ok ? [on.card.parts.signature, ...on.card.parts.abilities].some(a => a.pattern === id) : on.attempts > 0)
  })
})

describe('the separate checker on remixed cards', () => {
  const remix = [{ from: ZERGLING, gives: ['body'] }, { from: REAPER, gives: ['weapon', 'ability'] }]
  const good = card('checked', remix)

  it('passes a remixed card, with and without the request', () => {
    assert.deepEqual(codes(good), [])
    assert.deepEqual(codes(good, { remix }), [])
  })

  it('reads the same things to give from every unit as the generator does (RM2)', () => {
    for (const id of Object.keys(data.units)) assert.deepEqual(remixGives(check, `unit:${id}`), canGive(indexOf(data), `unit:${id}`), id)
  })

  const planted = [
    ['another main weapon', c => { c.parts.armament.primary.family = 'laser' }, 'RM3'],
    ['another class', c => { c.parts.class = 'walker' }, 'RM3'],
    ['another body plan', c => { c.parts.body.plan = 'humanoid' }, 'RM3'],
    ['an ability of neither', c => { c.inspiration.remix_parts[1] = { from: 'pattern:burrow', gives: ['ability'] }; c.inspiration.remix_of[1] = 'pattern:burrow' }, 'RM3'],
    ['one source', c => { c.inspiration.remix_of.pop(); c.inspiration.remix_parts.pop(); c.inspiration.remix_parts.push(c.inspiration.remix_parts[0]); c.inspiration.remix_of.push(c.inspiration.remix_of[0]) }, 'RM1'],
    ['an unknown source', c => { c.inspiration.remix_of[0] = 'unit:sc2.zerg.nobody'; c.inspiration.remix_parts[0].from = 'unit:sc2.zerg.nobody' }, 'RM1'],
    ['two bodies', c => { c.inspiration.remix_parts[1].gives.push('body') }, 'RM2'],
    ['a pattern that gives a body', c => { c.inspiration.remix_of[1] = 'pattern:burrow'; c.inspiration.remix_parts[1] = { from: 'pattern:burrow', gives: ['body'] } }, 'RM2'],
    ['sources in another order', c => { c.inspiration.remix_of.reverse() }, 'RM6'],
    ['no word of what they gave', c => { delete c.inspiration.remix_parts }, 'RM6'],
  ]
  for (const [name, change, code] of planted) {
    it(`finds ${name} (${code})`, () => {
      const c = structuredClone(good)
      change(c)
      assert.ok(codes(c).includes(code), JSON.stringify(checkCard(c, check).slice(0, 4)))
    })
  }

  it('with the request: other sources, a choice that was not kept, a remix that nobody asked for (RM6)', () => {
    assert.deepEqual(codes(good, { remix: null }), ['RM6'])
    assert.deepEqual(codes(good, { remix: sources(ZERGLING, REAPER) }), ['RM6', 'RM6'])
    assert.deepEqual(codes(good, { remix: sources(ZERGLING, KIROV) }), ['RM6'])
    assert.deepEqual(codes(roll(data, { seed: 'none', spice: 3, inputs: {} }).card, { remix }), ['RM6'])
  })

  it('a rare part is over the spice gate as soon as no source gives it (G5)', () => {
    const c = seeds(40).map(s => ask(s, sources(ZERGLING, 'pattern:become-invulnerable'), { spice: 1 })).find(r => r.ok)?.card
    assert.ok(c)
    assert.deepEqual(codes(c), [])
    const bare = structuredClone(c)
    delete bare.inspiration.remix_of
    delete bare.inspiration.remix_parts
    assert.ok(codes(bare).some(x => x === 'G5' || x === 'S6'))
  })
})

describe('what an ability from a source needs', () => {
  it('may stand above the spice gate too, so the ability comes in its least wild version (G5, S6, RM3)', () => {
    // sacrifice-for-allies has no variant at spice 1. The least wild (spice 2) needs a squad or drones, and a flier can only
    // have the drones, which are above the gate at spice 1. The generator used to skip to the variant of spice 3.
    for (const from of ['unit:ra1.soviet.yak', 'unit:sc2.terran.banshee']) for (const seed of seeds(4)) {
      const r = roll(data, { seed, spice: 1, inputs: { flavour: 'soviet', tier: 't2' }, remix: sources('pattern:sacrifice-for-allies', from) })
      assert.ok(r.ok, r.reason)
      assert.deepEqual(codes(r.card), [], `${from} ${seed}`)
      const spent = [r.card.parts.signature, ...r.card.parts.abilities].find(a => a.pattern === 'sacrifice-for-allies')
      assert.ok(data.patterns.find(p => p.id === 'sacrifice-for-allies').variants.find(v => v.id === spent.variant).min_spice === 2, spent.variant)
    }
  })
})

describe('many remixes', () => {
  it('300 random ones, units and patterns, two and three sources: no rule broken, and most of them blend', () => {
    const res = crossCheck(requestsRemix(inputLists(), 300))
    assert.equal(res.ok, true, JSON.stringify({ byCode: res.byCode, examples: res.examples, unavailable: Object.values(res.unavailable).filter(u => !u.expected) }, null, 1).slice(0, 3000))
    assert.ok(res.cards >= 260, `${res.cards} of 300 give a card`)
  })

  it('two units with nothing else asked always blend', () => {
    const units = Object.keys(data.units).map(id => `unit:${id}`).filter(from => canGive(indexOf(data), from).length)
    for (let i = 0; i < 60; i++) {
      const pair = [units[(i * 37) % units.length], units[(i * 53 + 11) % units.length]]
      if (pair[0] !== pair[1]) card(`pair-${i}`, sources(...pair), { spice: 1 + (i % 5) })
    }
  })
})

describe('npm run roll -- --remix', () => {
  it('takes the sources, and with = what each gives', () => {
    const r = run(['--seed', 'cli', '--spice', '3', '--plain', '--json', '--remix', `${ZERGLING}=body,${REAPER}=weapon+ability`], data)
    assert.equal(r.code, 0, r.err)
    assert.deepEqual(JSON.parse(r.out), card('cli', [{ from: ZERGLING, gives: ['body'] }, { from: REAPER, gives: ['weapon', 'ability'] }], { locks: {}, switches: [] }))
    const text = run(['--seed', 'cli', '--plain', '--remix', `${ZERGLING}=body,${REAPER}`], data).out
    assert.match(text, /Remix of: `unit:sc2\.zerg\.zergling` \(the body; you chose this\), `unit:sc2\.terran\.reaper` \(/)
  })

  it('whole units: the parts of the workshop go on a remixed card too', () => {
    const r = run(['--seed', 'cli', '--json', '--parts', '6', '--remix', `${ZERGLING},${KIROV}`], data)
    const c = JSON.parse(r.out)
    assert.ok(c.build && c.inspiration.remix_parts.length === 2)
    assert.deepEqual(codes(c, { remix: sources(ZERGLING, KIROV), workshop: { parts: 6 } }), [])
  })

  it('says what is wrong with exit code 2, and that sources do not blend with exit code 1', () => {
    for (const bad of ['foo', `${ZERGLING},`, ZERGLING, `${ZERGLING},unit:nobody`, `${ZERGLING}=body,${REAPER}=body`]) {
      const r = run(['--seed', 'cli', '--remix', bad], data)
      assert.equal(r.code, 2, bad)
      assert.match(r.err, /^[A-Z].*\.$/)
    }
    assert.equal(run(['--seed', 'cli', '--remix', `${CRUISER}=body,pattern:burrow`], data).code, 1)
  })
})
