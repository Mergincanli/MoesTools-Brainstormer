// Tests for the coverage report: the page in docs/ matches the data, its counts add up, merged and rejected patterns are
// left out (their units and examples go to the pattern they were merged into), a franchise counts once however it is
// written, the rule breaks and gaps read in plain words, and --check reports a stale page without writing anything.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, it, after } from 'node:test'
import { PAGE, REPO_ROOT, buildCoverage, gapGroups, loadCoverageData, patternUse, ruleInWords } from '../scripts/build-coverage.mjs'

const BUILD = path.join(REPO_ROOT, 'scripts/build-coverage.mjs')
const run = (...args) => spawnSync(process.execPath, [BUILD, ...args], { cwd: REPO_ROOT, encoding: 'utf8' })
const data = loadCoverageData()

const tmpDirs = []
after(() => { for (const d of tmpDirs) fs.rmSync(d, { recursive: true, force: true }) })

/** A small set of data: two franchises, three units, and the patterns given. */
const small = patterns => ({
  ...data,
  games: [{ id: 'g1', title: 'First', franchise: 'One' }, { id: 'g2', title: 'Second', franchise: 'Two' }, { id: 'g3', title: 'Third', franchise: 'Two' }],
  units: [
    { id: 'g1.a', name: 'A', game: 'g1', class: 'infantry', abilities: [{ patterns: ['new'] }], armament: [], modes: [] },
    { id: 'g2.b', name: 'B', game: 'g2', class: 'infantry', abilities: [], armament: [{ patterns: ['old'] }], modes: [] },
    { id: 'g3.c', name: 'C', game: 'g3', class: 'walker', abilities: [], armament: [], modes: [{ via: 'new' }] },
  ],
  patterns,
  registry: patterns,
})
const pattern = (id, more = {}) => ({ id, name: id, category: 'control', status: 'proposed', ...more })

describe('coverage report', () => {
  it('the page is in step with the data', () => {
    const res = run('--check')
    assert.equal(res.status, 0, `${res.stdout}${res.stderr}\nrun npm run coverage and commit the result`)
    assert.equal(fs.readFileSync(path.join(REPO_ROOT, PAGE), 'utf8'), buildCoverage())
  })

  it('counts every unit, pattern, rule break and gap note once', () => {
    const page = buildCoverage()
    assert.match(page, new RegExp(`\\| \\*\\*All games\\*\\* \\|.*\\*\\*${data.units.length}\\*\\* \\|`))
    const use = patternUse(data)
    assert.equal(use.length, data.patterns.filter(p => !['merged', 'rejected'].includes(p.status)).length)
    for (const r of use) {
      assert.ok(r.units.length > 0, `${r.pattern.id} is used by a unit`)
      assert.ok(r.researched.every(f => r.franchises.includes(f)), `${r.pattern.id}: a franchise with a unit is a known one`)
    }
    assert.equal(gapGroups(data).reduce((s, g) => s + g.notes.length, 0), data.units.reduce((s, u) => s + (u.fit_notes || []).length, 0))
    const section = page.slice(page.indexOf('## 4.'), page.indexOf('## 5.'))
    assert.equal(section.match(/^\| .*\(`[a-z-]+`\) \|/gm).length, use.length, 'one row per pattern')
  })

  it('agrees with the source units the patterns list', () => {
    // sync-patterns writes the same lists, so a pattern that nothing was merged into has the same units here.
    const into = new Set(data.patterns.map(p => p.merged_into).filter(Boolean))
    for (const r of patternUse(data)) if (!into.has(r.pattern.id)) assert.deepEqual(r.units, [...r.pattern.source_units].sort(), r.pattern.id)
  })

  it('leaves merged and rejected patterns out, and moves what they had', () => {
    const d = small([
      pattern('new', { other_examples: [{ franchise: 'Three' }] }),
      pattern('old', { status: 'merged', merged_into: 'middle', other_examples: [{ franchise: 'Four' }] }),
      pattern('middle', { status: 'merged', merged_into: 'new', shooter_analogues: [{ franchise: 'Five' }] }),
      pattern('dropped', { status: 'rejected', other_examples: [{ franchise: 'Six' }] }),
    ])
    const use = patternUse(d)
    assert.deepEqual(use.map(r => r.pattern.id), ['new'])
    assert.deepEqual(use[0].units, ['g1.a', 'g2.b', 'g3.c'])
    assert.deepEqual(use[0].researched, ['One', 'Two'])
    assert.deepEqual(use[0].franchises, ['Five', 'Four', 'One', 'Three', 'Two'])
    const page = buildCoverage(d)
    assert.match(page, /- \*\*Patterns:\*\* 1, without the 3 that were merged or rejected\./)
    assert.doesNotMatch(page, /`old`|`middle`|`dropped`/)
  })

  it('two patterns merged into each other do not hang it', () => {
    const use = patternUse(small([pattern('new', { status: 'merged', merged_into: 'old' }), pattern('old', { status: 'merged', merged_into: 'new' })]))
    assert.deepEqual(use, [])
  })

  it('counts a franchise once, whatever its capitals', () => {
    const [r] = patternUse(small([pattern('new', { other_examples: [{ franchise: 'ONE' }, { franchise: 'Six' }], shooter_analogues: [{ franchise: 'SIX' }] })]))
    assert.deepEqual(r.franchises, ['One', 'Six', 'Two'])
  })

  it('says a rule break in plain words, every one in the data', () => {
    const say = rule => ruleInWords(rule, data)
    assert.equal(say('weapon-families:cannon allowed.damage-types kinetic'), 'Cannon (weapon families) with Kinetic (damage types)')
    assert.equal(say('availability:unique min_tier t2'), 'Unique (availability) below T2')
    assert.equal(say('mobility:hover classes walker'), 'Hover (mobility types) on the class Walker / mech')
    assert.equal(say('roles:raider requires speed:>=fast|pattern:cloak'), 'Raider / flanker (roles) without any of these: speed "Fast" or more, pattern "Cloak"')
    for (const a of data.units.flatMap(u => u.atypical || [])) {
      const text = say(a.rule)
      assert.notEqual(text, a.rule)
      assert.doesNotMatch(text, /undefined|allowed\.|min_tier|"[a-z-]+"/, a.rule)
    }
  })

  it('tells a term that is missing from a term that lost', () => {
    const unit = (path_, wanted, used, note) => ({ id: 'g1.a', name: 'A', game: 'g1', fit_notes: [{ path: path_, wanted, used, note }] })
    const notes = gapGroups({ vocab: data.vocab, units: [
      unit('roles/secondary/0', 'scout', 'assault, raider'),
      unit('modes/1/body/plan', 'a sphere', 'disc'),
      unit('armament/0/slot', undefined, undefined, 'Why it did not fit.'),
    ] }).map(g => ({ title: g.title, ...g.notes[0] }))
    assert.deepEqual(notes, [
      { title: 'Roles', unit: 'g1.a', field: 'roles/secondary', used: 'Frontline assault, Raider / flanker', wanted: 'Scout / recon', exists: true },
      { title: 'Body plans', unit: 'g1.a', field: 'body/plan', used: 'Disc', wanted: 'a sphere', exists: false },
      { title: 'Everything else', unit: 'g1.a', field: 'armament/slot', used: '', wanted: 'Why it did not fit.', exists: false },
    ])
  })

  it('--check reports a stale or missing page and writes nothing; without it the page is written', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unit-forge-coverage-'))
    tmpDirs.push(dir)
    fs.cpSync(path.join(REPO_ROOT, 'data'), path.join(dir, 'data'), { recursive: true })
    const file = path.join(dir, PAGE)
    assert.equal(run('--root', dir, '--check').status, 1)
    assert.ok(!fs.existsSync(file))
    assert.equal(run('--root', dir).status, 0)
    assert.equal(run('--check', '--root', dir).status, 0)
    fs.appendFileSync(file, 'x\n')
    const stale = run('--root', dir, '--check')
    assert.equal(stale.status, 1)
    assert.match(stale.stdout, /out of date: docs\/research\/coverage\.md; run npm run coverage/)
    assert.ok(fs.readFileSync(file, 'utf8').endsWith('x\n'))
    assert.equal(run('--rot', dir).status, 2)
  })
})
