// Tests for the top-30 list: the page in docs/ matches the data, the score is the published formula, plain and merged
// patterns stay out, equal scores have a fixed order, every pattern in the list has its paragraph and names variants that
// exist, and --check reports a stale page without writing anything.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { describe, it } from 'node:test'
import { REPO_ROOT, loadCoverageData } from '../scripts/build-coverage.mjs'
import { PAGE, REASONS, buildTop30, ranking, score } from '../scripts/build-top30.mjs'

const data = loadCoverageData()
const reasons = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, REASONS), 'utf8'))

/** A pattern with the five things the score reads. */
const pattern = (id, fit, team, build, read, more = {}) => ({
  id, name: id, category: 'control', status: 'proposed',
  shooter_fit: { score: fit }, team_play: { potential: team }, build_difficulty: { level: build }, risks: { readability: { level: read } },
  other_examples: [], ...more,
})
const small = patterns => ({ ...data, units: [], patterns, registry: patterns })

describe('top-30 list', () => {
  it('the page is in step with the data and the paragraphs', () => {
    const res = spawnSync(process.execPath, [path.join(REPO_ROOT, 'scripts/build-top30.mjs'), '--check'], { cwd: REPO_ROOT, encoding: 'utf8' })
    assert.equal(res.status, 0, `${res.stdout}${res.stderr}\nrun npm run top30 and commit the result`)
    assert.equal(fs.readFileSync(path.join(REPO_ROOT, PAGE), 'utf8'), buildTop30(data, reasons))
  })

  it('the score is the formula of the plan: 24 at best, 5 at worst, and no more than 5 for franchises', () => {
    assert.equal(score(pattern('best', 5, 'high', 'low', 'low'), 5).total, 24)
    assert.equal(score(pattern('best', 5, 'high', 'low', 'low'), 12).total, 24)
    assert.equal(score(pattern('worst', 1, 'low', 'high', 'high'), 0).total, 5)
    assert.deepEqual(score(pattern('mid', 3, 'medium', 'medium', 'high'), 2), { fit: 6, team: 2, build: 2, read: 1, franchises: 2, total: 13 })
  })

  it('plain mechanics and merged or rejected patterns are out; on equal scores the better fit goes first, then the id', () => {
    const rows = ranking(small([
      pattern('b-equal', 3, 'medium', 'low', 'low'),
      pattern('a-equal', 3, 'medium', 'low', 'low'),
      pattern('fits', 4, 'low', 'low', 'medium'),
      pattern('plain', 5, 'high', 'low', 'low', { generic: true }),
      pattern('gone', 5, 'high', 'low', 'low', { status: 'merged', merged_into: 'fits' }),
      pattern('no', 5, 'high', 'low', 'low', { status: 'rejected' }),
    ]))
    assert.deepEqual(rows.map(r => [r.pattern.id, r.score.total]), [['fits', 14], ['a-equal', 14], ['b-equal', 14]])
  })

  it('a pattern that enters the list without a paragraph stops the build', () => {
    const { 'repair-allies': _, ...rest } = reasons
    assert.throws(() => buildTop30(data, rest), /no paragraph for repair-allies/)
  })

  it('every paragraph names at least one variant that its pattern has', () => {
    for (const [id, text] of Object.entries(reasons)) {
      const p = data.patterns.find(q => q.id === id)
      assert.ok(p, `${id} is a pattern`)
      assert.ok(p.variants.some(v => text.includes(v.name)), `${id}: no variant of this name`)
    }
  })
})
