// The card's text as the two review passes of 22 December 2026 settled it (docs/generator-rules.md, section 18,
// "Settled by the two review passes"): real names in short form (T-b), keys in summaries, lines for an ability without
// a key, what unit you buy (T-c), and where a long pitch is cut.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { loadGeneratorData } from '../scripts/lib/generator-data.mjs'
import { renderCard } from '../scripts/lib/render-card.mjs'
import { indexOf } from '../src/core/data.ts'
import { summaryFor, userLineFor } from '../src/core/fit.ts'
import { realNameIn, realNameInLine } from '../src/core/names.ts'
import { kindsAtTier, tellsOfKey } from '../src/core/patterns.ts'
import { blockOf } from '../src/core/data.ts'
import { roll } from '../src/core/roll.ts'
import { cutAtWord } from '../src/core/text.ts'

const data = loadGeneratorData()
const ix = indexOf(data)
const pat = id => data.patterns.find(p => p.id === id)
const summary = (id, v) => pat(id).variants.find(x => x.id === v).summary
const usesKey = Object.fromEntries(data.vocab['ability-kinds'].terms.map(t => [t.id, t.uses_key]))
const cards = []
for (let i = 0; i < 400; i++) {
  const r = roll(data, { seed: `text-${i}`, spice: 1 + (i % 5) })
  if (r.ok) cards.push(r.card)
}

describe('T-b: a real name in short form', () => {
  it('a capitalised word in mid-sentence is a name, also when no list holds it', () => {
    for (const [line, name] of [
      ['Only the toughest survive a Yamato blast.', 'Yamato'],
      ["It pins a target, as Gekko's Wingman concusses a defender.", 'Gekko'],
      ['Soldiers in the M.A.D. version run.', 'M.A.D'],
      ['The way a player steers a Locust wave.', 'Locust'],
    ]) assert.equal(realNameInLine(ix, line), name)
  })

  it('our own abbreviations, tiers, keys and first words are not names', () => {
    for (const line of [
      'The HUD shows it, an EMP blocks it, and AI followers of an RTS unit wait at T1, T2 or T3.',
      'Press Space, hold X, or tap Q.',
      'Heavy armour is slow. Soldiers run: they are fast; the rest is not.',
      'Shots "Fly" back.',
    ]) assert.equal(realNameInLine(ix, line), undefined, line)
    assert.equal(realNameIn(ix, 'Glint L2'), undefined, 'a working name is read by the lists only')
  })

  it('no rolled card has a line with such a name', () => {
    assert.ok(cards.length > 350)
    for (const c of cards) {
      const t = c.text, h = t.how_it_plays, m = c.matchups
      for (const line of [t.signature.effect, t.team_play_hook.text, h.as_user, h.as_target, h.teammates, h.tells, ...m.counterplay, ...[...m.strengths, ...m.weaknesses, ...m.counters, ...m.countered_by].map(x => x.why)]) {
        assert.equal(realNameInLine(ix, line), undefined, `${c.seed}: ${line}`)
      }
    }
  })
})

describe('T-c: keys in a summary, and lines for an ability without a key', () => {
  it('a summary that tells of a key shows the key the card uses, or does not fit', () => {
    assert.match(summaryFor(ix, summary('carry-passengers', 'hot-drop'), 'R'), /^On R, every rider/)
    assert.match(summaryFor(ix, summary('freeze-and-shatter', 'cold-snap'), 'Q'), /^On Q, a cold storm/)
    assert.match(summaryFor(ix, summary('overload-past-cap', 'escalating-burn'), 'Shift'), /\. Shift spends a captive/)
    assert.equal(summaryFor(ix, 'A short burst of speed; the key then has to recharge.', 'Space'), 'A short burst of speed; Space then has to recharge.')
    assert.equal(summaryFor(ix, summary('cloak', 'cloak-on-key'), undefined), undefined)
    assert.equal(summaryFor(ix, summary('rally-allies', 'standing-aura'), undefined), summary('rally-allies', 'standing-aura'), '"no key"')
    assert.equal(summaryFor(ix, summary('repair-allies', 'repair-beam'), undefined), 'Hold a beam or tool on one ally to restore its health.')
  })

  it('a variant whose summary tells of a key is never offered a kind without one', () => {
    let narrowed = 0
    for (const p of data.patterns) for (const v of p.generator ? p.variants : []) {
      const block = blockOf(p, v.id)
      if (!tellsOfKey(v.summary) || !block.kinds.some(k => usesKey[k])) continue
      const kinds = kindsAtTier(ix, block, 't3', undefined)
      assert.ok(kinds.length && kinds.every(k => usesKey[k]), `${p.id}/${v.id}: ${kinds}`)
      if (block.kinds.some(k => !usesKey[k])) narrowed++
    }
    assert.ok(narrowed > 0, 'the rule applies to at least one variant')
    for (const c of cards) for (const a of [c.parts.signature, ...c.parts.abilities]) {
      if (!usesKey[a.kind]) assert.ok(!tellsOfKey(summary(a.pattern, a.variant)), `${c.seed}: ${a.pattern}/${a.variant} is ${a.kind}`)
    }
  })

  it('"the key" becomes the key, and an ability without a key takes the line that says so first', () => {
    const line = 'You duck behind cover and press the key. It mends you.'
    const card = { parts: { class: 'vehicle', tier: 't2', mobility: {}, armour: {}, armament: {} }, band: 'low' }
    assert.match(userLineFor(ix, line, { ...card, kind: 'active', input: 'R' }), /^You duck behind cover and press R\./)
    const drones = roll(data, { seed: 'no-key', spice: 3, locks: { signature: { pattern: 'launch-drones', variant: 'bought-add-on', kind: 'passive', cooldown: null } } })
    assert.ok(drones.ok, drones.reason)
    assert.match(drones.card.text.how_it_plays.as_user, /^There is no key: you buy one drone/)
  })

  it("the page shows an extra ability's own key in its effect", () => {
    const extras = cards.flatMap(c => c.parts.abilities.map(a => ({ c, a, line: summary(a.pattern, a.variant) }))).filter(x => usesKey[x.a.kind] && /^On a key/.test(x.line))
    assert.ok(extras.length > 0)
    for (const { c, a } of extras) {
      const own = renderCard(c, data).split('\n').find(l => l.startsWith(`- **${pat(a.pattern).name}**`))
      const key = /key (\S+?)[.,]/.exec(own)?.[1]
      assert.ok(own.includes(` On ${key}, `) || !own.includes('On '), own)
    }
  })
})

describe('T-c: what unit you buy', () => {
  const parts = (o = {}) => ({ class: 'vehicle', tier: 't2', mobility: { speed: 'medium' }, armour: { class: 'medium' }, armament: { primary: { family: 'cannon', traits: [] }, secondary: null }, crew: { model: 'solo', passengers: null }, ...o })
  const reads = (line, p) => userLineFor(ix, line, { parts: p, band: 'low', kind: 'passive', input: undefined }) !== undefined
  const unarmed = { primary: null, secondary: null, conditional: [] }

  it('an armed or unarmed card, and a squad', () => {
    const puppeteer = 'You buy a T2 or T3 unit with no gun of its own.', buffer = 'You buy a unit with a modest weapon.', squad = 'When you buy a squad, you play its leader.'
    assert.equal(reads(puppeteer, parts()), false)
    assert.equal(reads(puppeteer, parts({ armament: unarmed })), true)
    assert.equal(reads(buffer, parts()), true)
    assert.equal(reads(buffer, parts({ armament: unarmed })), false)
    assert.equal(reads(squad, parts()), false)
    assert.equal(reads(squad, parts({ crew: { model: 'squad', passengers: null } })), true)
  })
})

describe('the pitch is cut where it still reads', () => {
  const cut = s => cutAtWord(s, 60, 10)
  it('a closing bracket stays; a loose word or two after a mark goes; no last word that needs a next one', () => {
    assert.equal(cut('A vehicle: It buys one drone (a scout or a repair drone) that follows it'), 'A vehicle: It buys one drone (a scout or a repair drone)')
    assert.equal(cut('A vehicle: It strikes anywhere at all on the map; destroying, in time, all'), 'A vehicle: It strikes anywhere at all on the map')
    // a mark or the end of the sentence right behind the cut: the clause is whole
    assert.equal(cut('A vehicle: It strikes anywhere at all, but only once a month.'), 'A vehicle: It strikes anywhere at all, but only once a month')
    assert.equal(cut('A vehicle: It strikes anywhere at all, but only once a week, then rests'), 'A vehicle: It strikes anywhere at all, but only once a week')
    assert.equal(cut('A vehicle: Its little helpers fly around it and then expire after a short'), 'A vehicle: Its little helpers fly around it and then expire')
    for (const c of cards) assert.doesNotMatch(c.text.pitch, /(?:[\s,;:([]|\s(?:a|an|the|of|to|from|with|and|or|as|at|in|on|by|after))$/i, c.text.pitch)
  })
  it('the pitch leaves out "No key:", and the effect keeps it', () => {
    let seen = 0
    for (const p of data.patterns) for (const v of p.generator ? p.variants : []) {
      if (!/^No key:/.test(v.summary)) continue
      for (let i = 0; i < 12; i++) {
        const r = roll(data, { seed: `no-key-${i}`, spice: 3, tier: 't3', locks: { signature: { pattern: p.id, variant: v.id, kind: 'passive', cooldown: null } } })
        if (!r.ok || !/^No key:/.test(r.card.text.signature.effect)) continue
        assert.doesNotMatch(r.card.text.pitch, /No key/, r.card.text.pitch)
        assert.match(r.card.text.pitch, /^[^:]+: [A-Z]/, r.card.text.pitch)
        seen++
      }
    }
    assert.ok(seen > 0)
  })
})
