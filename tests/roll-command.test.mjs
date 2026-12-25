// The roll command (scripts/roll.mjs) and the page of sample cards (scripts/build-cards.mjs): exit codes, the --json
// output read back as the same cards, the readable card, and the page's --check.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { describe, it } from 'node:test'
import { buildCards, PAGE } from '../scripts/build-cards.mjs'
import { loadGeneratorData, loadWorkshopData, REPO_ROOT } from '../scripts/lib/generator-data.mjs'
import { run } from '../scripts/roll.mjs'
import { roll } from '../src/core/roll.ts'
import { forge, withBuild } from '../src/core/workshop.ts'

const data = loadGeneratorData(), shop = loadWorkshopData()
/** The whole unit of a request, as the command makes it. */
const unit = (request, workshop = {}) => { const r = forge(data, shop, request, workshop); return withBuild(r.card, r.build, workshop) }
const cli = args => spawnSync(process.execPath, [path.join(REPO_ROOT, 'scripts', 'roll.mjs'), ...args], { encoding: 'utf8' })

describe('npm run roll', () => {
  it('a readable card by default, with no local path', () => {
    const r = cli(['--seed', 'command-1', '--spice', '3'])
    assert.equal(r.status, 0, r.stderr)
    const card = unit({ seed: 'command-1', spice: 3, inputs: {}, locks: {} })
    assert.ok(r.stdout.startsWith(`## ${card.text.name}`))
    for (const p of card.build.parts) assert.ok(r.stdout.includes(`**${p.name}**`), `${p.name} is not on the readable card`)
    assert.match(r.stdout, /All parts together: \+\d+% price/)
    assert.ok(!r.stdout.includes(REPO_ROOT) && !/\/home\/|\\Users\\|file:\/\//.test(r.stdout))
  })

  it('--json prints the card objects, which read back as the same cards; --count uses seeds made from the seed', () => {
    const one = run(['--seed', 'json-1', '--class', 'walker', '--json', '--lock', 'size=large'], data)
    assert.equal(one.code, 0)
    assert.deepEqual(JSON.parse(one.out), unit({ seed: 'json-1', spice: data.rules.defaults.spice, inputs: { class: 'walker' }, locks: { size: 'large' } }))
    const many = run(['--seed', 'json', '--count', '3', '--json', '--spice=4'], data)
    const cards = JSON.parse(many.out)
    assert.deepEqual(cards.map(c => c.seed.replace(/~\d+$/, '')), ['json-1', 'json-2', 'json-3'])
    cards.forEach(c => assert.deepEqual(c, unit({ seed: c.seed, spice: 4, inputs: {}, locks: {} }), 'the seed on a card gives it again'))
  })

  it('--plain prints the card alone, as it is rolled', () => {
    const r = run(['--seed', 'json-1', '--json', '--plain'], data)
    assert.deepEqual(JSON.parse(r.out), roll(data, { seed: 'json-1', spice: data.rules.defaults.spice, inputs: {}, locks: {} }).card)
  })

  it('the choices of the workshop: how many parts and guns, who fires them, a part by hand, a place left empty', () => {
    const args = ['--seed', 'choices', '--class', 'vehicle', '--parts', '6', '--guns', '2', '--self', '0', '--fit', 'best', '--part', 'roof=roof-gun:tesla:hand', '--part', 'rear=none', '--part=twist=none', '--json']
    const r = run(args, data)
    assert.equal(r.code, 0, r.err)
    const { parts } = JSON.parse(r.out).build, own = parts.filter(p => p.kind === 'gun' || p.kind === 'fitting')
    assert.deepEqual([own.length, own.filter(p => p.kind === 'gun').length, own.filter(p => p.hand).length], [6, 2, 2])
    assert.deepEqual(own.filter(p => p.at === 'roof').map(p => [p.id, p.family, p.hand]), [['roof-gun', 'tesla', true]])
    assert.ok(!parts.some(p => p.at === 'rear' || p.at === 'twist'))
  })

  it('a part that does not suit the unit is told, with exit code 1', () => {
    const r = run(['--seed', 'choices', '--class', 'infantry', '--part', 'front=bow-gun'], data)
    assert.equal(r.code, 1)
    assert.match(r.err, /bow-gun does not suit the unit/)
  })

  it('--leader turns the switch on (A13); without it a lock on such a pattern is refused', () => {
    const lock = ['--lock', 'signature={"pattern":"lose-match-on-death","variant":"war-leader","kind":"triggered","cooldown":null}']
    const off = run(['--seed', 'leader', ...lock], data)
    assert.equal(off.code, 2)
    assert.match(off.err, /needs the switch 'leader', which is off/)
    const on = run(['--seed', 'leader', '--leader', ...lock], data)
    assert.equal(on.code, 0, on.err)
    assert.match(on.out, /switch on: leader/)
    const [card] = on.cards
    assert.deepEqual(card, unit({ seed: card.seed, spice: 2, inputs: {}, locks: { signature: { pattern: 'lose-match-on-death', variant: 'war-leader', kind: 'triggered', cooldown: null } }, switches: ['leader'] }))
  })

  it('--out writes the output to a file and says how many cards, without the path', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unit-forge-roll-'))
    try {
      const file = path.join(dir, 'cards.json')
      const r = cli(['--seed', 'out', '--count', '2', '--json', '--out', file])
      assert.equal(r.status, 0, r.stderr)
      assert.equal(r.stdout.trim(), '2 cards written.')
      assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).length, 2)
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  })

  it('exit code 2 with one sentence for an unknown option or a bad value', () => {
    for (const args of [['--colour', 'red'], ['--spice', 'hot'], ['--spice', '9'], ['--class', 'tank'], ['--lock', 'wheels=big'], ['--lock', 'roles={bad'], ['--count', '0'], ['--seed'], ['--parts', '9'], ['--guns', '5'], ['--fit', 'tight'], ['--part', 'roof'], ['--part', 'roof=flywheel'], ['--part', 'drive=flywheel:hand'], ['--part', 'roof=roof-gun:cannon-ball'], ['--plain', '--parts', '3']]) {
      const r = cli(args)
      assert.equal(r.status, 2, `${args.join(' ')}: ${r.stdout}${r.stderr}`)
      assert.equal(r.stderr.trim().split('\n').length, 1, args.join(' '))
      assert.equal(r.stdout, '')
    }
  })

  it('exit code 1 and the reason for an unavailable roll (transport on infantry)', () => {
    const r = cli(['--seed', 'x', '--class', 'infantry', '--role', 'transport'])
    assert.equal(r.status, 1)
    assert.match(r.stderr, /unavailable/)
  })
})

describe('the page of sample cards', () => {
  it('npm run cards:check passes on the page in the repository, byte for byte (other line endings would not)', () => {
    const text = buildCards(data)
    assert.ok(fs.readFileSync(path.join(REPO_ROOT, PAGE)).equals(Buffer.from(text, 'utf8')), 'docs/cards.md is out of date: run npm run cards')
    const ok = spawnSync(process.execPath, [path.join(REPO_ROOT, 'scripts', 'build-cards.mjs'), '--check'], { encoding: 'utf8' })
    assert.equal(ok.status, 0, ok.stdout)
    assert.equal(text.split('\n### ').length - 1, 12, 'twelve cards')
    assert.ok(!/\r/.test(text), 'Unix line endings')
    assert.ok(!fs.readFileSync(path.join(REPO_ROOT, PAGE)).equals(Buffer.from(text.replace(/\n/g, '\r\n'), 'utf8')))
    assert.ok(!/\((?:[A-Z]{1,2}\d{1,2}|[A-Z]-[a-g])[,)]/.test(text) && !/\b(?:HC\d|K-[a-g]|T-[ab])\b/.test(text), 'no rule codes')
  })
})
