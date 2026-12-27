// The app's board (src/app/board.ts): saving, moving, editing, copying, export and import, in the shape of schemas/board.schema.json.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { describe, it } from 'node:test'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'
import { generatorFile } from '../scripts/lib/app-data.mjs'
import { newBench, refit, rollUnit } from '../src/app/bench.ts'
import { addBoard, BOARD_VERSION, cardOf, change, duplicate, edit, editsOf, emptyBoard, inColumn, MIGRATIONS, move, onBoard, pin, putBack, readBoard, remove, tagsOf, unitFrom, writeBoard } from '../src/app/board.ts'
import { boardText, canShow, compareRows, realUnitsOf, unitPrice, unitText } from '../src/app/card-view.ts'
import { appData } from '../src/app/data.ts'

const app = appData(generatorFile())
const schema = name => JSON.parse(fs.readFileSync(new URL(`../schemas/${name}.schema.json`, import.meta.url)))
const ajv = addFormats.default(new Ajv2020.default({ strict: false, allErrors: true }))
for (const s of ['common', 'concept-card']) ajv.addSchema(schema(s))
const valid = ajv.compile(schema('board'))
let k = 0
const now = () => ({ at: new Date(Date.UTC(2026, 11, 26, 12, 0, k++)).toISOString(), id: `id-${k}` })
const units = [...Array(8).keys()].map(i => rollUnit(app, newBench(app, { parts: i % 6 }), `board-${i}`).now)
const full = () => units.reduce((b, u) => pin(b, u, now()), emptyBoard(now().at))
const idOf = (b, i) => onBoard(b, units[i]).card.id
const names = (b, column) => inColumn(b, column).map(c => c.card.text.name)
const ok = b => { assert.ok(valid(JSON.parse(writeBoard(b, '1.0.0'))), JSON.stringify(valid.errors?.slice(0, 3))); for (const c of ['ideas', 'promising', 'shortlist', 'rejected']) assert.deepEqual(inColumn(b, c).map(x => x.position), inColumn(b, c).map((_, i) => i)) }

describe('the board', () => {
  it('has the newest unit on top, once, in the shape of its schema', () => {
    const b = full()
    ok(b)
    assert.deepEqual(names(b, 'ideas'), units.map(u => u.card.text.name).reverse())
    assert.equal(pin(b, units[3], now()), b)
  })
  it('gives a unit back as it was, and knows it again until it changes', () => {
    const b = full(), u = unitFrom(onBoard(b, units[2]).card)
    assert.deepEqual([u.card.parts, u.build, u.seed], [units[2].card.parts, units[2].build, units[2].card.seed])
    assert.equal(onBoard(b, u).card.id, idOf(b, 2))
    const place = u.build.parts.find(p => p.at !== 'action').at, other = refit(app, { ...newBench(app), now: u }, place).now
    assert.equal(onBoard(b, other), undefined)
    assert.equal(pin(b, other, now()).cards.length, 9)
  })
  it('moves a card within a column and to another one', () => {
    let b = full()
    b = move(b, idOf(b, 0), 'shortlist', undefined, now().at)
    b = move(b, idOf(b, 1), 'shortlist', idOf(b, 0), now().at)
    assert.deepEqual(names(b, 'shortlist'), [units[1], units[0]].map(u => u.card.text.name))
    b = move(b, idOf(b, 0), 'shortlist', idOf(b, 1), now().at)
    assert.deepEqual(names(b, 'shortlist'), [units[0], units[1]].map(u => u.card.text.name))
    assert.equal(inColumn(b, 'ideas').length, 6)
    ok(b)
    assert.equal(move(b, 'nobody', 'ideas', undefined, now().at), b)
  })
  it('keeps notes, tags and stars, and takes a card off', () => {
    let b = full()
    b = change(b, idOf(b, 4), { notes: 'Good trick', tags: [' heavy ', 'sneaky', 'heavy', ''], stars: 4 }, now().at)
    const c = cardOf(b, idOf(b, 4))
    assert.deepEqual([c.notes, c.tags, c.stars], ['Good trick', ['heavy', 'sneaky'], 4])
    assert.deepEqual(tagsOf(b), ['heavy', 'sneaky'])
    b = remove(b, idOf(b, 4), now().at)
    assert.equal(b.cards.length, 7)
    ok(b)
  })
  it('makes a copy right under the card, with an id of its own', () => {
    let b = full()
    const id = idOf(b, 5)
    b = duplicate(b, id, now())
    b = duplicate(b, id, now())
    const list = inColumn(b, 'ideas'), i = list.findIndex(c => c.card.id === id)
    assert.equal(list[i + 1].parent_id, id)
    assert.equal(list[i + 1].origin, 'duplicate')
    assert.equal(new Set(list.map(c => c.card.id)).size, 10)
    ok(b)
  })
})

describe('editing by hand', () => {
  it('changes the words and remembers which', () => {
    let b = full()
    const id = idOf(b, 0), e = editsOf(cardOf(b, id).card)
    assert.equal(edit(app.gen, b, id, e, now().at), b)
    b = edit(app.gen, b, id, { ...e, name: '  Iron Duck ', pitch: 'A duck of iron that quacks at tanks.' }, now().at)
    const c = cardOf(b, id)
    assert.equal(c.card.text.name, 'Iron Duck')
    assert.deepEqual(c.edited_fields, ['name', 'pitch'])
    b = edit(app.gen, b, id, { ...editsOf(c.card), name: ' ', pitch: 'short' }, now().at)
    assert.deepEqual([cardOf(b, id).card.text.name, cardOf(b, id).card.build.pitch], ['Iron Duck', 'A duck of iron that quacks at tanks.'])
    ok(b)
  })
  it('works out the price and the power again when a part changes', () => {
    const b = full(), id = idOf(b, 0), was = cardOf(b, id).card, e = editsOf(was)
    const heavy = app.gen.vocab['armour-classes'].terms.at(-1).id, next = edit(app.gen, b, id, { ...e, armour: heavy, speed: 'very-fast' }, now().at)
    const c = cardOf(next, id)
    assert.notDeepEqual(c.card.balance, was.balance)
    assert.deepEqual(c.edited_fields, ['speed', 'armour'])
    ok(next)
  })
})

describe('export and import', () => {
  it('reads back what it writes', () => {
    const b = change(full(), idOf(full(), 1), { stars: 3, tags: ['a'] }, now().at), r = readBoard(writeBoard(b, '1.0.0'), now().at)
    assert.ok(r.ok)
    assert.deepEqual([r.board, r.lost], [b, 0])
  })
  it('says no to what is not a board, and to a board of a newer app', () => {
    for (const [text, problem] of [['{', 'not-json'], ['[]', 'not-a-board'], ['{"cards":[]}', 'not-a-board'], [JSON.stringify({ ...full(), schema_version: '2.0.0' }), 'newer'], [JSON.stringify({ ...full(), schema_version: '1.1.0' }), 'newer']]) assert.deepEqual(readBoard(text, now().at), { ok: false, problem })
  })
  it('leaves out a broken card, mends the rest and counts what is lost', () => {
    const b = full(), raw = JSON.parse(writeBoard(b, '1.0.0'))
    raw.cards[0].card = { id: 'x' }
    raw.cards[1].stars = 99
    raw.cards[2].column = 'nowhere'
    raw.cards.push(raw.cards[3])
    const r = readBoard(JSON.stringify(raw), now().at)
    assert.equal(r.lost, 2)
    assert.equal(r.board.cards.length, 7)
    ok(r.board)
  })
  it('brings an older board up to date, one version at a time', () => {
    MIGRATIONS['0.1.0'] = { to: '0.2.0', change: b => ({ ...b, cards: b.kept, kept: undefined }) }
    MIGRATIONS['0.2.0'] = { to: BOARD_VERSION, change: b => ({ ...b, cards: b.cards.map(c => ({ ...c, notes: `${c.notes}!` })) }) }
    try {
      const b = full(), r = readBoard(JSON.stringify({ ...b, schema_version: '0.1.0', cards: [], kept: b.cards }), now().at)
      assert.ok(r.ok)
      assert.equal(r.board.schema_version, BOARD_VERSION)
      assert.ok(r.board.cards.length === 8 && r.board.cards.every(c => c.notes === '!'))
    } finally { delete MIGRATIONS['0.1.0']; delete MIGRATIONS['0.2.0'] }
  })
  it('adds the cards of another board and skips the ones it knows', () => {
    const b = full(), some = units.slice(0, 3).reduce((x, u) => pin(x, u, now()), emptyBoard(now().at))
    const r = addBoard(some, b, now().at)
    assert.deepEqual([r.added, r.known, r.board.cards.length], [5, 3, 8])
    ok(r.board)
  })
})

describe('the text of a unit and of the board', () => {
  it('names no real unit, though the layer does', () => {
    const b = change(full(), idOf(full(), 1), { notes: 'My note', stars: 2, tags: ['x'] }, now().at)
    // A name such as "Scout" is also a word of ours: only the names that our own lists do not have count.
    const ours = JSON.stringify([app.gen.vocab, app.shop, app.gen.names, app.gen.texts]).toLowerCase()
    const theirs = Object.values(app.names.units).map(u => u.name).filter(x => !ours.includes(x.toLowerCase()))
    assert.ok(theirs.length > 80, `${theirs.length} names`)
    for (const text of [...units.map(u => unitText(app, u)), boardText(app, b)]) for (const x of theirs) assert.ok(!new RegExp(`\\b${x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(text), x)
    assert.ok(units.some(u => realUnitsOf(app, u).length))
    const text = boardText(app, b)
    for (const x of ['## Ideas', 'My note', 'Stars: 2 of 5', 'Tags: x', ...units.map(u => u.card.text.name)]) assert.ok(text.includes(x), x)
    assert.ok(!/undefined|\[object/.test(text) && !/(?:unit|pattern):[a-z]/.test(text)) // an id follows at once; "near this unit: a minion ..." is plain text
  })
})

describe('units side by side', () => {
  it('gives every unit a value on every row, and knows the rows that are the same', () => {
    const three = units.slice(0, 3), rows = compareRows(app, three)
    for (const r of rows) {
      assert.equal(r.values.length, 3, r.name)
      for (const v of r.values) assert.ok(v.length && v.every(line => typeof line === 'string' && line), r.name)
      assert.ok(!r.of10 || r.of10.every(n => n >= 0 && n <= 10), r.name)
      assert.equal(r.same, new Set(r.values.map(v => v.join())).size === 1, r.name)
    }
    assert.deepEqual(rows.find(r => r.name === 'Power').of10, three.map(u => u.build.power))
    assert.ok(compareRows(app, [units[0], units[0]]).every(r => r.same))
  })
})

describe('taking a card off', () => {
  it('can be undone, on the old place, without losing what came after', () => {
    const b = full(), id = idOf(b, 4), was = cardOf(b, id), later = change(remove(b, id, now().at), idOf(b, 1), { notes: 'later' }, now().at)
    const back = putBack(later, was, now().at)
    ok(back)
    assert.deepEqual(names(back, 'ideas'), names(b, 'ideas'))
    assert.equal(cardOf(back, idOf(b, 1)).notes, 'later')
    assert.equal(putBack(back, was, now().at), back)
  })
})

describe('a board that somebody changed by hand', () => {
  const broken = make => { const b = structuredClone(full()); make(b.cards[2].card); return readBoard(JSON.stringify(b), now().at, c => canShow(app, c)) }
  it('is read without the cards that the app cannot show', () => {
    assert.equal(broken(() => {}).lost, 0)
    for (const make of [
      c => { delete c.parts.tier }, c => { delete c.parts.body }, c => { delete c.build.noun }, c => { delete c.build.links }, c => { delete c.matchups.counterplay },
      c => { c.parts.flavour = 'martian' }, c => { c.parts.class = 'boat' }, c => { c.text.how_it_plays.controls = 7 }, c => { c.build.parts = [null] },
    ]) {
      const r = broken(make)
      assert.deepEqual([r.ok, r.lost, r.board.cards.length], [true, 1, 7], String(make))
    }
  })
})

describe('the copied text', () => {
  it('has the price and the power that the screen shows, and those of the unit without its parts', () => {
    for (const u of units) {
      const line = unitText(app, u).split('\n').filter(l => l.startsWith('Cost '))
      assert.equal(line.length, 1)
      assert.ok(line[0].startsWith(`Cost ${unitPrice(app, u)}, power ${u.build.power} of 10,`), line[0])
      assert.match(line[0], new RegExp(`Without its parts: cost [A-Z][a-z ]+, power ${u.card.balance.power}\\.$`))
    }
  })
})
