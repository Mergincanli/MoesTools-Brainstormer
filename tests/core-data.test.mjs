// Tests for the generator's data side: the data version and data/manifest.json (rule G8; scripts/build-manifest.mjs),
// the loader (scripts/lib/generator-data.mjs), the key count kept in one place (src/core/keys.ts), and that src/core/
// stays pure (no Node or browser API, imports of .ts files only), so it can run unchanged in a browser.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { after, describe, it } from 'node:test'
import { manifestOf } from '../scripts/build-manifest.mjs'
import { dataVersionOf, HASHED_FOLDERS, loadGeneratorData, REAL_NAMES_FROM, REGISTRY, REPO_ROOT } from '../scripts/lib/generator-data.mjs'
import { indexOf } from '../src/core/data.ts'
import { LOCKABLE } from '../src/core/draft.ts'
import { countKeys } from '../src/core/keys.ts'

const BUILD = path.join(REPO_ROOT, 'scripts/build-manifest.mjs')
const tmpDirs = []
after(() => { for (const d of tmpDirs) fs.rmSync(d, { recursive: true, force: true }) })

/** A copy of what the data version is made from; `rewrite` may change each file's text on the way. */
function copyData(rewrite = (name, text) => text) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'unit-forge-core-'))
  tmpDirs.push(dir)
  for (const part of [...HASHED_FOLDERS, REGISTRY, ...REAL_NAMES_FROM]) {
    const files = part.endsWith('.json') ? [part] : fs.readdirSync(path.join(REPO_ROOT, part)).map(f => `${part}/${f}`)
    for (const f of files) {
      fs.mkdirSync(path.dirname(path.join(dir, f)), { recursive: true })
      fs.writeFileSync(path.join(dir, f), rewrite(f, fs.readFileSync(path.join(REPO_ROOT, f), 'utf8')))
    }
  }
  return dir
}

describe('G8: the data version', () => {
  it('data/manifest.json is up to date', () => {
    const file = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'data/manifest.json'), 'utf8'))
    assert.deepEqual(file, manifestOf(REPO_ROOT), 'run npm run manifest')
    assert.match(file.data_version, /^[0-9a-f]{64}$/)
  })

  it('formatting and line endings do not change it', () => {
    const squeezed = copyData((name, text) => JSON.stringify(JSON.parse(text)))
    const crlf = copyData((name, text) => JSON.stringify(JSON.parse(text), null, 4).replace(/\n/g, '\r\n'))
    assert.deepEqual(dataVersionOf(squeezed), dataVersionOf(REPO_ROOT))
    assert.deepEqual(dataVersionOf(crlf), dataVersionOf(REPO_ROOT))
  })

  const now = dataVersionOf(REPO_ROOT)
  /** The parts whose hash differs when one file is changed, and the data version then. */
  const after1 = (file, change) => {
    const v = dataVersionOf(copyData((name, text) => {
      if (name !== file) return text
      const d = JSON.parse(text)
      change(d)
      return JSON.stringify(d, null, 2)
    }))
    return { version: v.data_version, parts: Object.keys(v.parts).filter(k => v.parts[k].sha256 !== now.parts[k].sha256) }
  }

  it('it is made of the word lists, the patterns, the generator files, the workshop, the registry, the real names and the unit parts (DV A, sections 19 and 20)', () => {
    assert.deepEqual(Object.keys(now.parts), ['data/vocab', 'data/patterns', 'data/generator', 'data/workshop', 'data/pattern-registry.json', 'real names', 'unit parts'])
  })

  it('a change to a part changes it, and the hash of that part only', () => {
    const cases = [
      ['data/generator/rules.json', d => { d.attempts += 1 }, 'data/generator'],
      ['data/workshop/parts.json', d => { d.fittings[0].cost.price += 5 }, 'data/workshop'],
      ['data/pattern-registry.json', d => { d.patterns[0].category = 'other' }, 'data/pattern-registry.json'],
      ['data/units/ra3.json', d => { d.units[0].name += ' II' }, 'real names'],
      ['data/units/ra3.json', d => { d.units.find(u => u.armament?.length).armament[0].name = 'New gun' }, 'real names'],
      ['data/games.json', d => { d.games[0].factions[0].name += ' II' }, 'real names'],
      ['data/units/ra3.json', d => { d.units[0].body.size = d.units[0].body.size === 'huge' ? 'tiny' : 'huge' }, 'unit parts'],
    ]
    for (const [file, change, part] of cases) {
      const r = after1(file, change)
      assert.deepEqual(r.parts, [part], file)
      assert.notEqual(r.version, now.data_version, file)
    }
  })

  it("a change to a researched unit's texts, not its names or its parts, keeps it", () => {
    const r = after1('data/units/ra3.json', d => { d.units[0].summary = 'Another summary.' })
    assert.deepEqual(r, { version: now.data_version, parts: [] })
  })

  it('the manifest check passes on the repository and fails on stale data', () => {
    const ok = spawnSync(process.execPath, [BUILD, '--check'], { encoding: 'utf8' })
    assert.equal(ok.status, 0, ok.stdout + ok.stderr)
    const stale = copyData((name, text) => (name === 'data/generator/names.json' ? text.replace('"Rivet"', '"Rivets"') : text))
    fs.copyFileSync(path.join(REPO_ROOT, 'data/manifest.json'), path.join(stale, 'data/manifest.json'))
    const bad = spawnSync(process.execPath, [BUILD, '--check', stale], { encoding: 'utf8' })
    assert.equal(bad.status, 1)
    assert.match(bad.stdout, /out of date/)
  })
})

describe('the loader', () => {
  const data = loadGeneratorData()
  it('gives the module one plain object with every part it reads', () => {
    assert.equal(data.dataVersion, manifestOf(REPO_ROOT).data_version)
    assert.equal(Object.keys(data.vocab).length, fs.readdirSync(path.join(REPO_ROOT, 'data/vocab')).length)
    assert.equal(data.patterns.length, fs.readdirSync(path.join(REPO_ROOT, 'data/patterns')).length)
    assert.deepEqual(data.patterns.map(p => p.id), [...data.patterns.map(p => p.id)].sort())
    assert.ok(data.registry.length >= data.patterns.length)
    assert.equal(data.refKinds.size.ranked, true)
    assert.deepEqual([data.rules.kind, data.names.kind, data.texts.kind], ['rules', 'names', 'texts'])
    assert.ok(data.realNames.units.length > 0 && data.realNames.factions.length > 0 && data.realNames.games.length > 0)
    assert.doesNotThrow(() => JSON.stringify(data), 'plain data only')
  })

  it('the index rejects a rule value the code does not implement, rather than misreading it', () => {
    const copy = JSON.parse(JSON.stringify(data))
    copy.rules.defaults.avoided_blocks_implied = false
    assert.throws(() => indexOf(copy), /does not implement/)
  })
})

describe('locks and keys', () => {
  it('the lockable parts are the card schema\'s, in its order', () => {
    const schema = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'schemas/concept-card.schema.json'), 'utf8'))
    assert.deepEqual(LOCKABLE, schema.$defs.lockable.enum)
  })

  it('K-a: the example card has 1 key (its secondary weapon; its signature is on primary fire) and no passive, as the validator counts', () => {
    const ix = indexOf(loadGeneratorData())
    const card = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'docs/examples/concept-card.example.json'), 'utf8'))
    assert.deepEqual(countKeys(ix, card.parts), { keys: card.balance.keys, passives: 0 })
  })

  it('K1: a key-bound trait and the key ability that implies it are one button; K2: a signature on primary fire is not a key', () => {
    const ix = indexOf(loadGeneratorData())
    const parts = {
      roles: {}, body: {}, armour: {}, sensors: {}, crew: {},
      mobility: { traits: ['leap'] },
      armament: { primary: { family: 'blades' }, secondary: null, conditional: [] },
      signature: { pattern: 'leap', variant: null, kind: 'active' },
      abilities: [{ pattern: 'heal-self', variant: null, kind: 'passive' }],
    }
    assert.deepEqual(countKeys(ix, parts), { keys: 1, passives: 1 }, 'leap and its ability: one key')
    const fired = { ...parts, signature: { ...parts.signature, primary_fire: true } }
    assert.deepEqual(countKeys(ix, fired), { keys: 0, passives: 1 }, 'the signature on primary fire is not a key')
    assert.deepEqual(countKeys(ix, { ...fired, armament: { ...parts.armament, primary: null } }), { keys: 1, passives: 1 }, 'without a primary weapon it stays a key')
    const extra = { ...parts, abilities: [{ pattern: 'heal-self', variant: null, kind: 'active', primary_fire: true }] }
    assert.deepEqual(countKeys(ix, extra), { keys: 2, passives: 0 }, 'an extra ability is never on primary fire')
    assert.deepEqual(countKeys(ix, { ...parts, signature: { ...parts.signature, kind: 'passive' } }), { keys: 1, passives: 2 }, 'under a passive ability the trait keeps its own key')
  })
})

describe('src/core/ is pure', () => {
  const dir = path.join(REPO_ROOT, 'src/core')
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.ts'))
  const code = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '')
  it('uses no Node or browser API, no clock and no random source', () => {
    const banned = [/\bprocess\b/, /\bnode:/, /\brequire\s*\(/, /\bDate\b/, /Math\.random/, /\bcrypto\b/, /\bfs\b/, /\bwindow\b/, /\bdocument\b/, /\bconsole\b/, /\bglobalThis\b/, /\bperformance\b/, /\bfetch\s*\(/]
    for (const f of files) for (const b of banned) assert.doesNotMatch(code(f), b, `${f} uses ${b}`)
  })

  it('imports only its own .ts files, and types with import type', () => {
    for (const f of files) {
      for (const m of code(f).matchAll(/^\s*import\s+(type\s+)?[^'"]*from\s+'([^']+)'/gm)) {
        assert.match(m[2], /^\.\/[a-z-]+\.ts$/, `${f} imports ${m[2]}`)
      }
    }
  })
})
