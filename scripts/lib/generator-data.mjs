// Reads the generator's data from the repository and builds the one plain object that src/core/ takes (GeneratorData
// in src/core/types.ts), and works out the data version every card records (rule G8). The module itself reads no
// files, so it runs unchanged in a browser; this loader is its Node side.
//
// Usage from another script:  import { loadGeneratorData } from './lib/generator-data.mjs'; const data = loadGeneratorData()
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

/** The folders whose files make up the data version, in the order they are hashed. After them come the pattern
 *  registry and the real names. */
export const HASHED_FOLDERS = ['data/vocab', 'data/patterns', 'data/generator', 'data/workshop']
export const REGISTRY = 'data/pattern-registry.json'
/** What the real names are read from. */
export const REAL_NAMES_FROM = ['data/units', 'data/games.json']

// A byte-order mark is dropped before parsing; file names are sorted by code unit, the same order on every system.
const readJson = (root, rel) => JSON.parse(fs.readFileSync(path.join(root, ...rel.split('/')), 'utf8').replace(/^﻿/, ''))
const jsonFiles = (root, dir) => fs.readdirSync(path.join(root, ...dir.split('/'))).filter(f => f.endsWith('.json')).sort()

/** The real names the name and text checks read (T-a, T-b): unit names and their weapons' names, faction names, game
 *  titles and franchises. The patterns' own example names and source terms travel with the patterns. */
export function realNamesOf(root = REPO_ROOT) {
  const games = readJson(root, 'data/games.json').games
  const units = jsonFiles(root, 'data/units').flatMap(f => readJson(root, `data/units/${f}`).units)
  return {
    units: units.map(u => u.name),
    // Section 18: the name check also reads the weapon names of the researched units.
    weapons: units.flatMap(u => (u.armament ?? []).map(w => w.name)).filter(n => typeof n === 'string' && n.length > 0),
    factions: games.flatMap(g => g.factions.map(x => x.name)),
    games: games.map(g => (g.franchise ? { title: g.title, franchise: g.franchise } : { title: g.title })),
  }
}

/** The parts of the researched units that a remix reads (rule sheet, section 20), by unit id. Of a unit's facts only
 *  these count for the data version: a change to its texts, sources or numbers keeps it. */
export function unitPartsOf(root = REPO_ROOT) {
  const units = jsonFiles(root, 'data/units').flatMap(f => readJson(root, `data/units/${f}`).units)
  const slots = ['primary', 'secondary']
  const place = w => (slots.includes(w.slot) ? slots.indexOf(w.slot) : slots.length)
  return Object.fromEntries([...units].sort((a, b) => (a.id < b.id ? -1 : 1)).map(u => {
    const weapons = (u.armament ?? []).filter(w => w.slot !== 'passenger').sort((a, b) => place(a) - place(b)) // a guest's gun is not its own
    return [u.id, {
      class: u.class,
      tier: u.tier?.band ?? null,
      roles: [u.roles.primary, ...(u.roles.secondary ?? [])],
      mobility: { base: u.mobility.base, traits: u.mobility.traits ?? [], speed: u.mobility.speed },
      body: { plan: u.body.plan, size: u.body.size },
      armour: { class: u.armour.class, models: u.armour.models ?? [] },
      sensors: { sight: u.sensors.sight, traits: u.sensors.traits ?? [] },
      crew: u.crew.model,
      weapons: weapons.map(w => ({ family: w.family, damage: w.damage ?? null, delivery: w.delivery ?? null, mount: w.mount, traits: w.traits ?? [] })),
      patterns: [...new Set([...(u.abilities ?? []), ...(u.armament ?? [])].flatMap(x => x.patterns ?? []))],
    }]
  }))
}

/**
 * The data version (G8): a content hash of the data the generator reads: the word lists, the patterns, the generator
 * files, the workshop's files, the pattern registry, the real names it checks against and the units' parts for a remix.
 *   canonical JSON of a file = JSON.stringify(JSON.parse(its text)): no spaces and no line breaks, so formatting,
 *     indentation and line endings do not change the hash (the data, including the order of keys, does).
 *   folder hash   = sha256 of, for each .json file of the folder in name order: name + "\n" + canonical JSON + "\n".
 *   registry      = sha256 of its canonical JSON; real names = sha256 of the canonical JSON of realNamesOf; unit parts =
 *     sha256 of the canonical JSON of unitPartsOf.
 *   data version  = sha256 of, for each part (the folders of HASHED_FOLDERS in that order, the registry, the real
 *     names, the unit parts): part + "\n" + its hash + "\n".
 * All text is hashed as UTF-8; hashes are written in lower-case hex.
 */
export function dataVersionOf(root = REPO_ROOT) {
  const parts = {}
  const hashOf = text => crypto.createHash('sha256').update(text, 'utf8').digest('hex')
  for (const dir of HASHED_FOLDERS) {
    const h = crypto.createHash('sha256')
    const files = jsonFiles(root, dir)
    for (const f of files) h.update(`${f}\n${JSON.stringify(readJson(root, `${dir}/${f}`))}\n`, 'utf8')
    parts[dir] = { files: files.length, sha256: h.digest('hex') }
  }
  parts[REGISTRY] = { sha256: hashOf(JSON.stringify(readJson(root, REGISTRY))) }
  const names = realNamesOf(root)
  parts['real names'] = { names: Object.values(names).reduce((n, list) => n + list.length, 0), sha256: hashOf(JSON.stringify(names)) }
  const units = unitPartsOf(root)
  parts['unit parts'] = { units: Object.keys(units).length, sha256: hashOf(JSON.stringify(units)) }
  return { data_version: hashOf(Object.entries(parts).map(([part, { sha256 }]) => `${part}\n${sha256}\n`).join('')), parts }
}

/** The workshop's three files (rule sheet, section 19), in the shape src/core/workshop.ts takes (WorkshopData). */
export function loadWorkshopData(root = REPO_ROOT) {
  return Object.fromEntries(['rules', 'parts', 'words'].map(n => [n, readJson(root, `data/workshop/${n}.json`)]))
}

/**
 * Everything src/core/ reads, as one plain object: the word lists, the patterns (sorted by file name), the pattern
 * registry, the link kinds of schemas/common.schema.json, the three generator files, the real names the name check
 * needs (realNamesOf), the units' parts for a remix (unitPartsOf) and the data version. The workshop's parts come apart
 * from it (loadWorkshopData).
 */
export function loadGeneratorData(root = REPO_ROOT) {
  const vocab = {}
  for (const f of jsonFiles(root, 'data/vocab')) {
    const v = readJson(root, `data/vocab/${f}`)
    vocab[v.id] = { id: v.id, version: v.version, terms: v.terms }
  }
  const patterns = jsonFiles(root, 'data/patterns').map(f => readJson(root, `data/patterns/${f}`))
  const generator = {}
  for (const f of jsonFiles(root, 'data/generator')) {
    const d = readJson(root, `data/generator/${f}`)
    generator[d.kind] = d
  }
  for (const kind of ['rules', 'names', 'texts']) {
    if (!generator[kind]) throw new Error(`data/generator has no file of kind '${kind}'`)
  }
  return {
    dataVersion: dataVersionOf(root).data_version,
    vocab,
    patterns,
    registry: readJson(root, REGISTRY).patterns,
    refKinds: readJson(root, 'schemas/common.schema.json')['x-ref-kinds'],
    rules: generator.rules,
    names: generator.names,
    texts: generator.texts,
    realNames: realNamesOf(root),
    units: unitPartsOf(root),
  }
}
