// What the app keeps in the browser (src/app/store.ts): it has to cope with an empty, a full, a closed and a broken store.
import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { generatorFile } from '../scripts/lib/app-data.mjs'
import { firstPicks, newBench, rollUnit } from '../src/app/bench.ts'
import { emptyBoard, pin } from '../src/app/board.ts'
import { appData } from '../src/app/data.ts'
import { BOARD_KEY, loadBoard, loadPicks, loadSettings, newSeed, saveBoard, savePicks, saveSettings, brokenBoard, startClean } from '../src/app/store.ts'

const app = appData(generatorFile()), first = firstPicks(app), at = '2026-12-26T12:00:00.000Z'
const board = pin(emptyBoard(at), rollUnit(app, newBench(app), 'store-1').now, { at, id: 'one' })
/** @type {Map<string, string>} */
let kept
beforeEach(() => { kept = new Map(); globalThis.localStorage = { getItem: k => kept.get(k) ?? null, setItem: (k, v) => { kept.set(k, v) }, removeItem: k => { kept.delete(k) } } })

describe('what the browser keeps', () => {
  it('gives back the board, the choices and how the page looks', () => {
    assert.equal(loadBoard().board.cards.length, 0)
    assert.equal(saveBoard(board), true)
    assert.deepEqual(loadBoard(), { board, said: '' })
    const picks = { ...first, class: 'aircraft', guns: 2, mix: first.mix.map((l, i) => (i ? l : { text: 'Thor', gives: 'body' })) }
    savePicks(picks)
    assert.deepEqual(loadPicks(first), picks)
    assert.deepEqual(loadSettings(), { blueprint: false })
    saveSettings({ blueprint: true, theme: 'dark' })
    assert.deepEqual(loadSettings(), { blueprint: true, theme: 'dark' })
  })
  it('puts a board that it cannot read aside, and says so', () => {
    kept.set(BOARD_KEY, '{"half')
    assert.match(loadBoard().said, /could not be read/)
    assert.equal(brokenBoard(), '{"half')
    kept.set(BOARD_KEY, JSON.stringify({ ...board, cards: [...board.cards, { nothing: true }] }))
    const r = loadBoard()
    assert.equal(r.board.cards.length, 1)
    assert.match(r.said, /^1 card /)
  })
  it('leaves the board of a newer version alone', () => {
    const text = JSON.stringify({ ...board, schema_version: '1.1.0' })
    kept.set(BOARD_KEY, text)
    const r = loadBoard()
    assert.deepEqual([r.newer, r.board.cards.length, kept.get(BOARD_KEY), brokenBoard()], [true, 0, text, null])
    assert.match(r.said, /newer version/)
  })
  it('can start again without losing the board', () => {
    saveBoard(board)
    const text = kept.get(BOARD_KEY)
    startClean()
    assert.deepEqual([loadBoard().board.cards.length, brokenBoard()], [0, text])
  })
  it('leaves out choices that have the wrong shape', () => {
    kept.set('unit-forge.picks', JSON.stringify({ ...first, spice: 'hot', mix: [{ text: 1 }], class: 'aircraft', other: 1 }))
    const picks = loadPicks(first)
    assert.equal(picks.class, 'aircraft')
    for (const k of ['spice', 'mix', 'other']) assert.ok(!(k in picks), k)
  })
  it('works in a browser that keeps nothing', () => {
    globalThis.localStorage = { getItem() { throw new Error('closed') }, setItem() { throw new Error('closed') } }
    assert.equal(loadBoard().board.cards.length, 0)
    assert.equal(saveBoard(board), false)
    assert.deepEqual([loadPicks(first), loadSettings()], [{}, { blueprint: false }])
  })
  it('makes seeds that are easy to read out', () => {
    const seeds = Array.from({ length: 50 }, newSeed)
    assert.equal(new Set(seeds).size, 50)
    for (const s of seeds) assert.match(s, /^[0-9a-f]{8}$/)
  })
})
