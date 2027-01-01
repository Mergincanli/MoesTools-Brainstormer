// Finding things in the app's library (src/app/library.ts).
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { generatorFile, libraryFile } from '../scripts/lib/app-data.mjs'
import { appData } from '../src/app/data.ts'
import { filtersOf, find, kindLabel, unitsOn } from '../src/app/library.ts'

const app = appData(generatorFile()), lib = libraryFile()

describe('the library', () => {
  it('has everything on a shelf when nothing is asked', () => {
    assert.deepEqual(find(app, lib, 'units', '', {}), unitsOn(lib))
    assert.deepEqual(find(app, lib, 'abilities', ' ', { kind: '' }), lib.abilities)
  })
  it('every value of every filter finds something', () => {
    for (const shelf of ['units', 'abilities']) for (const f of filtersOf(app, lib, shelf)) for (const o of f.options) {
      const n = find(app, lib, shelf, '', { [f.id]: o.id }).length
      assert.ok(n > 0 && n <= (shelf === 'units' ? unitsOn(lib) : lib.abilities).length, `${shelf}: ${f.name} ${o.label} finds ${n}`)
      assert.ok(o.label && !/^[a-z]/.test(o.label), `${f.name}: "${o.label}"`)
    }
  })
  it('looks for every word, and a name comes first', () => {
    assert.equal(find(app, lib, 'units', 'overlord', {})[0].name, 'Overlord')
    assert.ok(find(app, lib, 'units', 'Overlord', {}).length >= 1)
    assert.ok(find(app, lib, 'units', 'tesla', { game: 'ra2' }).every(u => u.game === 'ra2'))
    assert.deepEqual(find(app, lib, 'units', 'nothing-has-this-word', {}), [])
    const both = find(app, lib, 'abilities', 'shield ally', {})
    assert.ok(both.length < find(app, lib, 'abilities', 'shield', {}).length)
  })
  it('filters go together', () => {
    const on = { class: 'aircraft', tier: 't3' }
    for (const u of find(app, lib, 'units', '', on)) assert.deepEqual([u.class, u.tier], ['aircraft', 't3'])
    assert.ok(find(app, lib, 'abilities', '', { fit: '4' }).every(a => a.fit.score >= 4))
  })
  it('leaves the units of the realistic games to the realism section, but keeps their cards', () => {
    const more = { ...lib, units: [...lib.units, { ...lib.units[0], id: 'coh3.dak.tiger', game: 'coh3', real: { model: 'ww2/de-tiger/de-tiger-1-early', army: 'dak' } }] }
    assert.ok(!find(app, more, 'units', '', {}).some(u => u.real) && !find(app, more, 'units', '', { game: 'coh3' }).length)
    assert.ok(!filtersOf(app, more, 'units').some(f => f.options.some(o => o.id === 'coh3')))
    assert.equal(unitsOn(more).length, unitsOn(lib).length)
  })
  it('every kind of ability has a name', () => {
    for (const a of lib.abilities) assert.match(kindLabel(app, a.kind), /^[A-Z]/)
  })
})
