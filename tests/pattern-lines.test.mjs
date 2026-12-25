// The lines of the patterns that a card prints (docs/generator-rules.md, section 11 and rule T-c) speak about one unit:
// the card has one variant of a pattern, so a line about "some versions" says nothing about it. On 22 December 2026 three
// of four cards had such a line. This test keeps them out when patterns are added or reworded. The other lines of a list
// are reserves and notes, and may say what they like.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { loadGeneratorData } from '../scripts/lib/generator-data.mjs'
import { indexOf } from '../src/core/data.ts'
import { withoutNotes } from '../src/core/fit.ts'
import { realNameInLine } from '../src/core/names.ts'
import { blockFor } from '../src/core/patterns.ts'
import { roll } from '../src/core/roll.ts'

const data = loadGeneratorData()
const ix = indexOf(data)
const ids = new Set(data.patterns.map(p => p.id).filter(id => id.includes('-')))

/** What a line on a card never holds. */
const FAULTS = {
  'talk about versions of the pattern': l => /\b(?:(?:some|most|many|other|base|basic) (?:versions?|variants?)|(?:this|the) variant|variants|the default\.|base form)\b/i.test(l),
  'the id of a pattern': l => (l.match(/\b[a-z]+(?:-[a-z]+)+\b/g) ?? []).some(w => ids.has(w)),
  'he or she for a player or a unit': l => /\b(?:he|him|his|she|her)\b/i.test(l),
}
const TEAM_FAULTS = {
  'a line about the enemy team': l => /^(?:The )?(?:enemy|victims?'?s?'?) team\b/i.test(l),
  'a team-play label': l => new RegExp(`^(?:${data.vocab['team-play-hooks'].terms.map(t => t.label.replace(/[^\w ]/g, '.')).join('|')})\\s*:`, 'i').test(l),
}
const faultsOf = (line, faults = FAULTS) => Object.keys(faults).filter(k => faults[k](line))

/** The lines a card takes first: every summary and reason, the first two of counterplay and teammates, the first of the
 *  others. A line that names a real thing is never printed (T-b). */
function firstLines(p) {
  const T = p.player_translation
  const out = [...p.variants.map(v => ['summary', v.summary]), ...p.counterplay.slice(0, 2).map(l => ['counterplay', l]), ...T.teammates.slice(0, 2).map(l => ['teammates', l])]
  for (const k of ['as_user', 'as_target', 'feedback']) out.push([k, T[k][0]])
  for (const b of [p.generator, ...p.variants.map(v => v.overrides ?? {})]) for (const k of ['adds_strengths', 'adds_weaknesses', 'counters', 'countered_by']) for (const r of b[k] ?? []) out.push([k, r.why])
  return out.map(([k, l]) => [k, withoutNotes(ix, l)]).filter(([, l]) => realNameInLine(ix, l) === undefined)
}

describe('the lines a card prints speak about one unit', () => {
  it('in every pattern that can roll', () => {
    const found = []
    for (const p of data.patterns) if (p.generator) {
      for (const [k, l] of firstLines(p)) for (const f of [...faultsOf(l), ...(k === 'teammates' ? faultsOf(l, TEAM_FAULTS) : [])]) found.push(`${p.id}, ${k}: ${f}: ${l}`)
    }
    assert.deepEqual(found, [])
  })

  it('on 600 rolled cards, whichever line of a list they took', () => {
    const found = []
    let n = 0
    for (let i = 0; i < 600; i++) {
      const r = roll(data, { seed: `one-unit-${i}`, spice: 1 + (i % 5) })
      if (!r.ok) continue
      n++
      const t = r.card.text, h = t.how_it_plays, m = r.card.matchups
      for (const l of [t.pitch, t.signature.effect, h.as_user, h.as_target, h.tells, ...m.counterplay, ...[m.strengths, m.weaknesses, m.counters, m.countered_by].flat().map(x => x.why)]) for (const f of faultsOf(l)) found.push(`${r.card.seed}: ${f}: ${l}`)
      for (const l of [t.team_play_hook.text, h.teammates]) for (const f of [...faultsOf(l), ...faultsOf(l, TEAM_FAULTS)]) found.push(`${r.card.seed}: ${f}: ${l}`)
    }
    assert.ok(n > 500, `${n} cards`)
    assert.deepEqual(found, [])
  })
})

// What wording alone could not solve (research/generator/review.md, "For step 4"): one twist of a pattern for which the
// pattern's shared line was wrong. Each has a line, a kind or an exclusion of its own now.
describe('a twist that the shared lines do not fit has its own', () => {
  const pattern = id => data.patterns.find(p => p.id === id)
  const own = { 'command-companion': ['helper-drone'], 'build-structure': ['deploy-into-structure'], 'reveal-area': ['global-class-ping'], 'block-abilities': ['break-passives'], 'heal-from-debuff': ['home-field', 'own-fire', 'thrive-on-poison', 'absorb-shots', 'borrowed-time'] }

  it('its matchup reasons are not those of the other twists', () => {
    for (const [id, variants] of Object.entries(own)) {
      const shared = pattern(id).generator
      for (const v of variants) {
        const b = blockFor(ix, id, v)
        const same = k => JSON.stringify(b[k]) === JSON.stringify(shared[k])
        // The twists of heal-from-debuff that feed on something else take either list from the pattern no longer.
        assert.ok(!same('counters') || !same('countered_by'), `${id} ${v}`)
      }
    }
    const block = blockFor(ix, 'heal-from-debuff', 'home-field')
    assert.ok(![...block.counters, ...block.countered_by].some(r => r.ref === 'weapon-trait:slow'), 'a hazard field, not a slowing weapon')
  })

  it('a controller that holds one victim, or takes only machines, never comes with the overload', () => {
    const alone = ['lasting-link', 'hack-machine']
    for (const v of pattern('mind-control').variants) assert.equal(blockFor(ix, 'mind-control', v.id).excludes.includes('pattern:overload-past-cap'), alone.includes(v.id), v.id)
    const overload = [{ pattern: 'overload-past-cap', variant: 'tipping-point', kind: 'passive', cooldown: null }]
    const signature = variant => ({ pattern: 'mind-control', variant, kind: 'channel', cooldown: 'medium' })
    const ask = (seed, locks) => roll(data, { seed, spice: 4, inputs: { tier: 't3' }, locks })
    for (const v of alone) {
      const r = ask('one-victim', { signature: signature(v), abilities: overload })
      assert.ok(!r.ok, v)
      assert.match(r.reason, /overload-past-cap/)
    }
    assert.ok(ask('many-victims', { signature: signature('pay-per-capture'), abilities: overload }).ok)
    for (let i = 0; i < 12; i++) {
      const r = ask(`any-controller-${i}`, { abilities: overload })
      assert.ok(r.ok, r.reason)
      assert.ok(!alone.includes(r.card.parts.signature.variant), r.card.parts.signature.variant)
    }
  })

  it('a field that moves with the unit is never one it unpacks for', () => {
    assert.deepEqual(blockFor(ix, 'dampen-missile-fire', 'moving-field').kinds, ['passive'])
  })
})
