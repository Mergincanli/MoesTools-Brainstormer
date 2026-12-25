// Tests for the check of the generator's data files (scripts/check-generator-data.mjs): the repository passes, and a
// copy with one thing broken fails with a line that says what.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, it, after } from 'node:test'

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const CHECK = path.join(REPO_ROOT, 'scripts/check-generator-data.mjs')
const run = (...args) => spawnSync(process.execPath, [CHECK, ...args.filter(Boolean)], { encoding: 'utf8' })
const errorsOf = r => r.stdout.split('\n').filter(l => l.startsWith('ERROR'))

const tmpDirs = []
after(() => { for (const d of tmpDirs) fs.rmSync(d, { recursive: true, force: true }) })
// One file of the repository with a change to its text, in a throwaway folder.
function changed(file, change) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unit-forge-generator-'))
  tmpDirs.push(dir)
  const text = fs.readFileSync(path.join(REPO_ROOT, file), 'utf8')
  const after = change(text)
  assert.notEqual(after, text, `the change of ${file} changed nothing`)
  const f = path.join(dir, path.basename(file))
  fs.writeFileSync(f, after)
  return f
}
// A copy of what the check reads: the schemas, the data, the example card and the validator (its Ajv setup is compared).
function copyWith(file, change) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unit-forge-generator-'))
  tmpDirs.push(dir)
  for (const d of ['schemas', 'data', 'docs/examples', 'scripts/validate.mjs']) fs.cpSync(path.join(REPO_ROOT, d), path.join(dir, d), { recursive: true })
  const f = path.join(dir, file)
  const data = JSON.parse(fs.readFileSync(f, 'utf8'))
  change(data)
  fs.writeFileSync(f, JSON.stringify(data, null, 2))
  return dir
}

describe('check of the generator data', () => {
  it('passes on the repository', () => {
    const r = run()
    assert.equal(r.status, 0, r.stdout.split('\n').filter(l => l.startsWith('ERROR')).join('\n') + r.stderr)
    assert.equal(r.stdout.trim().split('\n').at(-1), 'PASSED')
  })

  it('A11: the list Mustafa confirmed (17 and 18 pairs on 22 December 2026, 7 and 1 more on 24 December): the same mechanic, mostly a repeat', () => {
    const { same_mechanic: list } = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'data/generator/rules.json'), 'utf8'))
    assert.deepEqual(['same', 'repeat'].map(v => list.filter(e => e.verdict === v).length), [24, 19])
  })

  const SHEET = 'docs/generator-rules.md'
  const fails = (args, ...lines) => {
    const r = run(...args)
    assert.equal(r.status, 1, r.stdout.trim().split('\n').at(-1))
    for (const l of lines) assert.ok(errorsOf(r).some(e => l.test(e)), `expected ${l}, got:\n${errorsOf(r).join('\n')}`)
    return errorsOf(r)
  }

  it('fails on an empty sheet: no rule codes and no word lists to compare with', () => {
    fails(['--sheet', changed(SHEET, () => '')], /no section 2 with rule codes/, /no section 11 with rule codes/, /names soviet nouns: .* no list/, /names empire second: .* no list/)
  })

  it('fails when one section of the sheet, or the label of one word list, is not found', () => {
    assert.equal(fails(['--sheet', changed(SHEET, s => s.replace('\n## 9. ', '\n## Nine '))], /no section 9 with rule codes/).length, 1)
    assert.equal(fails(['--sheet', changed(SHEET, s => s.replace('**Allied** (clean', '**The Allies** (clean'))], /names allied words: .* no list/).length, 1)
  })

  it("fails when a word list is not in the sheet's order", () => {
    assert.equal(fails(['--sheet', changed(SHEET, s => s.replace('Rivet, Piston', 'Piston, Rivet'))], /names soviet nouns: not in the sheet's order/).length, 1)
    assert.equal(fails(['--sheet', changed(SHEET, s => s.replace('second Mist, Gale', 'second Gale, Mist'))], /names empire second: not in the sheet's order/).length, 1)
  })

  it('fails when a rule code of the sheet has no place, T-c and a code nobody has thought of yet included', () => {
    const without = code => changed('research/generator/data/coverage.json', s => { const c = JSON.parse(s); delete c.codes[code]; return JSON.stringify(c) })
    for (const code of ['T-c', 'K-g', 'N4']) assert.equal(fails(['--coverage', without(code)], new RegExp(`rule code ${code} of the sheet is missing`)).length, 1)
    fails(['--sheet', changed(SHEET, s => s.replace('**T-c A line', '**T-d A line'))], /rule code T-d of the sheet is missing/)
  })

  it('fails on an option without a file, or one it does not know', () => {
    fails(['--sheet'], /--sheet is unknown or has no file/)
    fails(['--sheets', SHEET], /--sheets is unknown or has no file/)
  })

  it('counts no key for a signature that is fired with primary fire (K2), so the example card has complexity 3', () => {
    assert.match(run().stdout, /example card Rime Burr: power 4, complexity 3, cost 4 \(low\), 1 key/)
    const dir = copyWith('docs/examples/concept-card.example.json', c => { delete c.parts.signature.primary_fire })
    fails([dir], /example card: power 4, complexity 4, .* 2 key/)
  })

  const pair = (a, b) => ({ a, b, verdict: 'same', note: 'a test entry' })
  const broken = [
    ['a top-level property that the schema does not have', 'data/generator/rules.json', d => { d.extra = true }, /rules\.json: \/ must NOT have additional properties/],
    ['a pattern id that does not exist', 'data/generator/rules.json', d => { d.role_fit.engineer.patterns.push('no-such-pattern') }, /'no-such-pattern' is not in data\/patterns/],
    ['a variant id that does not exist', 'data/generator/rules.json', d => { d.hard_control.entries.find(e => e.pattern === 'burrow').variants = ['no-such-variant'] }, /'no-such-variant' is not a variant of burrow/],
    ['a same-mechanic pair of bare pattern ids', 'data/generator/rules.json', d => { d.same_mechanic.push(['dash', 'leap']) }, /rules\.json: \/same_mechanic\/\d+ must be object/],
    ['a same-mechanic side with a variant that does not exist', 'data/generator/rules.json', d => { d.same_mechanic.push(pair({ pattern: 'dash', variants: ['no-such-variant'] }, { pattern: 'leap' })) }, /'no-such-variant' is not a variant of dash/],
    ['a same-mechanic pair listed twice, the sides swapped', 'data/generator/rules.json', d => { d.same_mechanic.push(pair({ pattern: 'dash' }, { pattern: 'leap' }), pair({ pattern: 'leap' }, { pattern: 'dash' })) }, /the pair .* is listed twice/],
    ['a same-mechanic pair where one side implies the other', 'data/generator/rules.json', d => { d.same_mechanic.push(pair({ pattern: 'carry-passengers', variants: ['tunnel-carrier'] }, { pattern: 'burrow' })) }, /tunnel-carrier implies burrow/],
    ['a kind that is never with a part that does not exist (A12)', 'data/generator/rules.json', d => { d.defaults.kind_never_with.deploy.push('handling:no-such-handling') }, /'no-such-handling' is not a term of handling/],
    ['a switch with a pattern that does not exist (A13)', 'data/generator/rules.json', d => { d.switches.leader.push('no-such-pattern') }, /switches: pattern 'no-such-pattern' is not in data\/patterns/],
    ['a pattern behind two switches (A13)', 'data/generator/rules.json', d => { d.switches.other = ['lose-match-on-death'] }, /a pattern has one switch at most/],
    ['a name word that is a real unit\'s name', 'data/generator/names.json', d => { d.soviet.words.noun.push('Kirov') }, /T-a name check fails: words of real names \[Kirov\]/],
    ['a card sentence that names a real game', 'data/generator/texts.json', d => { d.neutral.pitch = 'A unit in the style of Red Alert.' }, /real-name check: neutral\.pitch: 'red alert'/],
    ['a unit word that no pattern line uses', 'data/generator/texts.json', d => { d.unit_words.gigantic = ['size:huge'] }, /'gigantic' is in no pattern line/],
    ['a unit word with a part that does not exist', 'data/generator/texts.json', d => { d.unit_words.cheap = ['cost:no-such-band'] }, /'no-such-band' is not a term of cost-bands/],
    ['a missing escape line for a weapon family of the hard-control list', 'data/generator/texts.json', d => { delete d.escapes.cryo }, /no escape line for cryo/],
  ]
  for (const [name, file, change, line] of broken) {
    it(`fails on ${name}`, () => {
      fails([copyWith(file, change)], line)
    })
  }
})
