// The app's two data files (scripts/lib/app-data.mjs) and the lookups on them (src/app/data.ts).
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { generatorFile, libraryFile } from '../scripts/lib/app-data.mjs'
import { loadGeneratorData, loadWorkshopData } from '../scripts/lib/generator-data.mjs'
import { appData, choicesOf, LEADER, nameOf, priceOf } from '../src/app/data.ts'
import { canGive } from '../src/core/remix.ts'
import { forge } from '../src/core/workshop.ts'

const file = generatorFile(), lib = libraryFile(), app = appData(file)

describe('generator.json', () => {
  it('rolls the same units as the repository\'s data', () => {
    const data = loadGeneratorData(), shop = loadWorkshopData()
    for (let i = 0; i < 40; i++) {
      const ask = [{ seed: `app-${i}`, spice: 1 + (i % 5) }, { parts: i % 8 }]
      assert.deepEqual(forge(app.gen, app.shop, ...ask), forge(data, shop, ...ask))
    }
  })
  it('has no sources and no review notes, and is not too big for a phone', () => {
    for (const p of file.generator.patterns) {
      assert.ok(!('sources' in p) && !('review' in p), p.id)
      for (const e of [...(p.other_examples ?? []), ...(p.shooter_analogues ?? [])]) assert.ok(!('note' in e) && !('confidence' in e), p.id)
    }
    assert.ok(JSON.stringify(file).length < 2_500_000)
  })
})

describe('library.json', () => {
  it('has every researched unit and every pattern in use, by name', () => {
    assert.equal(lib.units.length, Object.keys(file.names.units).length)
    assert.equal(lib.abilities.length, file.generator.patterns.filter(p => !['merged', 'rejected'].includes(p.status)).length)
    for (const list of [lib.units, lib.abilities]) for (let i = 1; i < list.length; i++) assert.ok(list[i - 1].name.localeCompare(list[i].name, 'en') <= 0)
  })
  it('every unit has what its card shows, and every link to an ability goes somewhere', () => {
    const abilities = new Set(lib.abilities.map(a => a.id)), units = new Set(lib.units.map(u => u.id))
    for (const u of lib.units) {
      for (const k of ['name', 'faction', 'class', 'role', 'base', 'speed', 'plan', 'size', 'armour', 'crew', 'memorable', 'asPlayer']) assert.equal(typeof u[k], 'string', `${u.id} ${k}`)
      assert.ok(file.names.games[u.game], `${u.id} has the unknown game ${u.game}`)
      assert.ok(u.sources.length && u.sources.every(s => s.url.startsWith('http')), u.id)
      for (const a of u.abilities) for (const p of a.patterns) assert.ok(abilities.has(p), `${u.id}: ${p}`)
    }
    for (const a of lib.abilities) {
      assert.ok(a.asUser.length && a.asTarget.length && a.counterplay.length && a.versions.length, a.id)
      for (const u of a.units) assert.ok(units.has(u), `${a.id}: ${u}`)
      for (const p of a.related) assert.ok(abilities.has(p), `${a.id}: ${p}`)
    }
  })
})

describe('the lookups', () => {
  it('everything a remix can take has a name of its own, and can give something', () => {
    assert.equal(new Set(app.things.map(t => t.name.toLowerCase())).size, app.things.length)
    assert.ok(app.things.length > 200)
    for (const t of app.things) assert.ok(canGive(app.index, t.ref).length, t.name)
    assert.ok(!app.things.some(t => t.ref === `pattern:${LEADER}`))
  })
  it('names a thing, lists the choices and works out a price', () => {
    assert.equal(nameOf(app, 'unit:generals.china.overlord'), 'Overlord')
    assert.equal(nameOf(app, 'pattern:bombard-area'), 'Bombard an area')
    assert.deepEqual(choicesOf(app, 'tiers').map(t => t.label), ['Tier 1', 'Tier 2', 'Tier 3'])
    assert.ok(!choicesOf(app, 'classes').some(c => /research only/i.test(c.label)))
    const bands = app.gen.vocab['cost-bands'].terms
    assert.equal(priceOf(app, bands[0].id, 1), bands[1].label)
    assert.equal(priceOf(app, bands.at(-1).id, 2), bands.at(-1).label)
  })
})
