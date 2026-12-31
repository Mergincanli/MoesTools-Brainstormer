// The realism section of the app: its data file (scripts/lib/app-data.mjs), finding things in it (src/app/realism.ts) and what may be shown of them.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { describe, it } from 'node:test'
import { libraryFile, realismFile } from '../scripts/lib/app-data.mjs'
import { realOf } from '../src/app/drawing/picture.ts'
import { fetchModels, models } from '../src/app/kit/units/index.js'
import { armiesOf, byCountry, coloursOf, factsOf, filtersOf, find, gameOf, kindOf, modelOf, pageOf, shortName, sideOf } from '../src/app/realism.ts'
import { isBare, nameOf, studio } from '../src/app/studio.ts'

const source = JSON.parse(fs.readFileSync(new URL('../data/realism.json', import.meta.url), 'utf8')), real = realismFile()
const all = real.families.flatMap(f => f.variants.map(v => [f, v])), ids = found => found.flatMap(x => x.variants.map(v => v.id))
const family = id => real.families.find(f => f.id === id), at = id => all.find(([, v]) => v.id === id)

describe('realism.json', () => {
  it('has every family and every variant, in the order of the data, without the notes of the researchers', () => {
    assert.deepEqual(real.families.map(f => [f.id, f.variants.map(v => v.id)]), source.families.map(f => [f.id, f.variants.map(v => v.id)]))
    assert.ok(!('about' in real) && all.every(([, v]) => !('uncertain' in v)))
    // The address of an open card is the id of its variant.
    assert.equal(new Set(all.map(([, v]) => v.id)).size, all.length)
  })
  it('names each game unit once for a variant, with a game and a side', () => {
    for (const [, v] of all) {
      assert.equal(new Set(v.units.map(u => u.id)).size, v.units.length, v.id)
      for (const u of v.units) assert.ok(real.games.some(g => g.id === gameOf(u.id)) && real.sides[sideOf(u.id)]?.name, u.id)
    }
    for (const g of real.games) assert.ok(g.name !== g.id && g.tag !== g.id, g.id)
    for (const s of Object.values(real.sides)) assert.ok(s.army === null || real.armies[s.army], s.name)
  })
  it('knows which units have a card in the library, and the library knows which real thing they show', () => {
    const { units } = libraryFile(), cards = new Set(units.map(u => u.id)), games = new Set(real.games.map(g => g.id))
    for (const [, v] of all) for (const u of v.units) assert.equal(!!u.known, cards.has(u.id), u.id)
    const things = new Set(all.map(([f, v]) => modelOf(f, v)))
    for (const u of units) {
      assert.equal(!!u.real, games.has(u.game), u.id)
      if (u.real?.army) assert.ok(things.has(u.real.model), `${u.id}: ${u.real.model}`)
    }
  })
})

describe('the realism section', () => {
  it('has everything when nothing is asked, and keeps families whole and countries together', () => {
    const found = find(real, 'ww2', ' ', { kind: '' }), countries = byCountry(real, found)
    assert.deepEqual(ids(found), all.map(([, v]) => v.id))
    assert.deepEqual(countries.flatMap(c => c.found), found, 'a country is in one piece')
    for (const c of countries) for (const k of c.kinds) assert.equal(family(k.at)?.kind, k.id)
    const tigers = found.filter(x => x.variants.some(v => /\bTiger I/.test(v.name)))
    assert.deepEqual(tigers.map(x => x.family.id), ['de-tiger'])
    for (const { variants } of found) for (let i = 1; i < variants.length; i++) assert.ok(variants[i - 1].from <= variants[i].from, `${variants[i].id}: by year`)
  })
  it('every value of every filter finds something, and only that', () => {
    const filters = filtersOf(real, 'ww2'), is = { nation: f => f.nation, kind: kindOf }
    assert.deepEqual(filters.map(f => f.name), ['Country', 'Kind', 'Game'])
    for (const f of filters) for (const o of f.options) {
      const found = find(real, 'ww2', '', { [f.id]: o.id })
      assert.ok(ids(found).length > 0 && ids(found).length < all.length, `${f.name} ${o.label}`)
      for (const x of found) for (const v of x.variants) assert.ok(f.id === 'game' ? v.units.some(u => gameOf(u.id) === o.id) : is[f.id](x.family, v) === o.id, `${v.id} is not ${o.id}`)
    }
    assert.deepEqual(filtersOf(real, 'another-era').flatMap(f => f.options), [])
  })
  it('filters and words go together, and a family stays one family', () => {
    const [x, ...more] = find(real, 'ww2', 'TIGER', { kind: 'tank-destroyer', nation: 'de' }).filter(f => f.family.id === 'de-tiger')
    assert.ok(x && !more.length && x.variants.length < x.family.variants.length)
    assert.ok(ids(find(real, 'ww2', 'jagdtiger', {})).includes('de-jagdtiger'))
    assert.deepEqual(find(real, 'ww2', 'nothing-has-this-word', {}), [])
    assert.deepEqual(find(real, 'ww2', 'tiger', { nation: 'fr' }), [])
  })
  it('says little: twelve words about a family, short facts, and a name of its own for every card of a family', () => {
    for (const f of real.families) {
      assert.ok(f.about.split(' ').length <= 20 && /^[A-Z0-9].*\.$/.test(f.about), f.about)
      assert.equal(new Set(f.variants.map(v => shortName(f, v))).size, f.variants.length, f.id)
    }
    assert.deepEqual(factsOf('Crew 5. Length 8.45 m; width 3.56 m. 8.8 cm KwK 36 L/56. later No. 4 rifle.'), ['Crew 5', 'Length 8.45 m', 'Width 3.56 m', '8.8 cm KwK 36 L/56. later No. 4 rifle'])
    for (const [, v] of all) assert.ok(factsOf(v.facts).length && v.refs.every(url => pageOf(url)), v.id)
    assert.equal(pageOf('https://commons.wikimedia.org/wiki/Category:Tiger_(P)'), 'Photos on Wikimedia Commons: Tiger (P)')
  })
})

describe('the pictures of real things', () => {
  it('wear the colours of their country, or of the army that uses them', () => {
    const first = id => armiesOf(real, ...at(id))[0]
    assert.deepEqual([first('de-tiger-1-early'), first('de-inf-dak-panzergrenadier'), first('us-sherman-m4a1-75')], ['de', 'dak', 'us'])
    for (const [f, v] of all) for (const a of armiesOf(real, f, v)) assert.ok(real.armies[a], `${v.id}: ${a}`)
    for (const [f, v] of all.filter(([f]) => f.nation === 'it')) assert.equal(armiesOf(real, f, v)[0], 'it')
  })
  it('there is a choice of colours only where they are not the same', () => {
    assert.deepEqual(coloursOf(['de', 'dak'], { dak: {} }), ['de', 'dak'])
    assert.deepEqual(coloursOf(['us', 'uk', 'ca'], { ca: {} }), ['us', 'ca'])
    assert.deepEqual(coloursOf(['us', 'uk']), ['us'])
    assert.deepEqual(coloursOf(['de'], { dak: {} }), ['de'])
  })
  it('two variants, and two armies of one variant, have pictures of their own', () => {
    const names = all.flatMap(([f, v]) => ['de', 'dak'].map(a => nameOf({ of: realOf(modelOf(f, v), a) })))
    assert.equal(new Set(names).size, all.length * 2)
  })
  it('show no shape at all without a model of their own', async () => {
    await fetchModels()
    const { stage } = studio
    studio.stage = {}
    for (const [f, v] of all) assert.equal(isBare(realOf(modelOf(f, v), f.nation)), !(modelOf(f, v) in models), v.id)
    assert.ok(isBare(realOf('coh3.dak.not-known-yet', '')))
    // The old flat drawing has only shapes that are not theirs.
    studio.stage = null
    assert.ok(all.every(([f, v]) => isBare(realOf(modelOf(f, v), f.nation))))
    studio.stage = stage
  })
})
