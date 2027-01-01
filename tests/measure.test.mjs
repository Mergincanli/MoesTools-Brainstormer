// Tests for scripts/measure.mjs, which builds docs/research/odds-and-costs.md. The full page takes a minute and a half, so
// the script itself is not run here: its functions are, on a few cards and on all real units. The last test looks whether
// the page on disk still has the odds and the prices of the data as it is now.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { describe, it } from 'node:test'
import { loadGeneratorData, REPO_ROOT } from '../scripts/lib/generator-data.mjs'
import { PAGE, buildPage, hits, measure, patternsOf, realUnits, requestOf, rollCards, shares, splitUnits } from '../scripts/measure.mjs'

const data = loadGeneratorData()
const all = realUnits()
const { units, realism } = splitUnits(all)
const cards = rollCards(data, 15)
const m = measure(data, cards, units, realism)

describe('measuring the odds and the costs', () => {
  it('a share counts a row once for each value it has', () => {
    assert.deepEqual(shares([['a'], ['a', 'b'], ['a', 'a'], []], r => r), { a: 75, b: 25 })
  })

  it('hits: exact, and at most one band away', () => {
    assert.deepEqual(hits([[1, 1], [2, 3], [5, 4], [1, 4]]), { n: 4, exact: 25, near: 75 })
  })

  it('the requests: a fifth of them at each spice, and the same cards every time', () => {
    assert.deepEqual([0, 1, 4, 5].map(requestOf), [{ seed: 'm-0', spice: 1 }, { seed: 'm-1', spice: 2 }, { seed: 'm-4', spice: 5 }, { seed: 'm-5', spice: 1 }])
    assert.deepEqual(rollCards(data, 7, 5), cards.slice(5, 7))
  })

  it('reads every real unit in the shape of a card', () => {
    const files = fs.readdirSync(path.join(REPO_ROOT, 'data/units')).map(f => JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'data/units', f), 'utf8')).units)
    assert.equal(all.length, files.flat().length)
    assert.ok(realism.length && realism.every(u => /^(coh[123]|mow2|hll)$/.test(u.game)), 'the realism section is counted apart')
    assert.equal(units.length + realism.length, all.length)
    const known = new Set(data.patterns.map(p => p.id))
    for (const u of all) for (const p of patternsOf(u.parts)) assert.ok(known.has(p), `${u.id}: ${p}`)
  })

  it('every table adds up, and has a row for each part that a card can have', () => {
    for (const l of m.lists.filter(l => l.list !== 'weapon-families')) assert.ok(Math.abs(l.rows.reduce((n, r) => n + r.cards, 0) - 100) < 1e-6, l.title)
    for (const t of m.cost.bands) for (const side of [t.cards, t.real]) assert.ok(Math.abs(Object.values(side).reduce((a, b) => a + b, 0) - 100) < 1e-6 || side === t.cards, t.label)
    assert.equal(Object.values(m.cost.games).reduce((n, h) => n + h.n, 0), m.priced)
    assert.equal(m.cost.unseen.n, m.priced)
  })

  it('the cost points find the real price: about half of the bands exactly, and nine in ten at most one off (B3)', () => {
    // The first points of section 10 gave 31% and 74%. A change that falls back towards that should be seen.
    assert.ok(m.cost.all.exact >= 45 && m.cost.all.near >= 88, JSON.stringify(m.cost.all))
    assert.ok(m.cost.unseen.exact >= 40 && m.cost.unseen.near >= 85, JSON.stringify(m.cost.unseen))
    assert.ok(m.cost.unseen.exact <= m.cost.all.exact + 5, 'points tried on a new game do not do much better than on the games they come from')
  })

  it('the page on disk has the odds and the prices of the data as it is now', () => {
    const page = fs.readFileSync(path.join(REPO_ROOT, PAGE), 'utf8')
    const stale = `${PAGE} is out of date: run npm run measure and commit the result`
    const row = (label, number) => new RegExp(`^\\| ${label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\| ${number} \\|`, 'm')
    for (const l of m.lists.filter(l => l.own)) for (const r of l.rows) assert.match(page, row(r.label, r.number), `${stale} (${l.title}: ${r.label})`)
    const all = buildPage(data, m).split('\n').find(l => l.startsWith('| **All**'))
    assert.ok(page.includes(all), `${stale} (the prices)`)
  })
})
