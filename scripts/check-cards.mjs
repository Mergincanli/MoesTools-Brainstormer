// Checks rolled concept cards against the approved rule sheet (docs/generator-rules.md, section 13, item P3).
//
// Usage: node scripts/check-cards.mjs [--root <dir>] [--no-validator] <card.json> [<card.json> ...]
//   card.json       a file that holds one card, or a list of cards
//   --root <dir>    the repository whose data the cards are judged against (default: this repository)
//   --no-validator  skip the validator's own card rules (scripts/validate.mjs), which run on a throwaway copy of the data
//
// Output: one line per problem, '<file>[#<index>] <rule code> <path on the card>: <sentence>', then a summary line.
// Exit codes: 0 every card passes; 1 a card breaks a rule, or a file can't be read or parsed; 2 no file given.
//
// Why a separate checker. The generator (src/core/) is written by someone else from the same rule sheet. This file
// never reads the generator's code and the generator never reads this one: where both read a rule the same way, rolled
// cards pass; where they differ, one of them misread the sheet, and that is what this arrangement is meant to find. So
// every rule here is read from the sheet and every number from the data files (data/vocab, data/patterns,
// data/generator); no number of the sheet is typed in. Where the sheet does not say enough to check a rule exactly,
// only the certain part is checked and the rest is listed under "Could not check" below.
//
// As a module:
//   loadCheckData(root)                 reads everything the checker needs (its own reading; no shared loader)
//   checkCard(card, data, options)      the problems of one card, [{ code, path, message }]; an empty list = it passes.
//                                       options.workshop is what the player asked of the workshop, when it is known: the
//                                       counts and the defaults of section 19 are then checked too. options.remix is
//                                       the remix that was asked for (null: none), when it is known (section 20)
//   validateCards(cards, root)          the validator's own card rules on a batch (one validate() call on a throwaway
//                                       copy of the folders it reads, with the cards written where it looks for
//                                       example cards); scripts/validate.mjs is not changed
//   checkCards(cards, data, options)    both, per card (options.validator false skips the validator)
//   countKeys(card, data)               the key count (K-a, K-c, K-g), kept in this one place
//
// Rule codes are the sheet's own (G1 ... T-c). Three more: CS the card schema, V a card rule of scripts/validate.mjs,
// and for the rows of sections 7 and 11, which have no codes of their own, S7 (section 7: crew, seats, death, nature,
// availability, unarmed, passengers, resource) and S11 (section 11: what each text field is built from).
//
// Checks (exact unless marked partial):
//   CS    the card schema, with the validator's Ajv setup and x-vocab keyword
//   G8    generator.data_version equals data/manifest.json's data_version, when that file exists
//   V     the validator's card rules (validateCards; G1, G2, G3, G4, A1, A3, A7, C2, M2 live there; C2 and A7 are
//         checked here as well, being cheap)
//   G1    what the validator does not read: no part is a term that is for research only (source_only), typed link or
//         not; and a second form's weapon goes with the second form's class and mobility and with its own delivery and
//         traits (allowed, excluded, requires), as any weapon does with the unit
//   I1    the inputs (class, tier, flavour, role) are the card's parts
//   A2    every ability has a variant that exists
//   A4    a key kind has a cooldown band its kind can roll (rules.cooldowns); passive and triggered have none
//   A6    no pattern twice; the number of abilities is within the tier's counts (counts.abilities); partial: a card
//         below its tier's smallest count is not reported, since G16 lets a card take only what fits
//   A7    conflicts_with, either side; A11 rules.same_mechanic pairs (sides a and b: a pattern, and the variants it holds for)
//   A8    an implied pattern: link is one of the card's abilities (the signature or an extra)
//   A12   no ability has a kind that never goes with a link the card has (rules.defaults.kind_never_with)
//   A13   every switch the card names exists (rules.switches), and no ability is a pattern of a switch it does not name
//   A9    a second form only from transform (rules.defaults.second_form), one entry, another class the transform
//         pattern allows, a mobility of that class with its default handling and an allowed speed, exactly one form that
//         flies when the version says so (defaults.second_form.one_flies), 0 or 1 weapon
//         (counts.second_form_weapons) of a family that class can use
//   A10   an adaptive weapon only with an ability that implies it; it has 2 to 4 conditional weapons
//         (counts.conditional_weapons) whose 'when' kind is the one the implying pattern names
//         (defaults.adaptive.when_links); it is the primary weapon, or the secondary when the implying pattern requires
//         a weapon family; no conditional weapons without an adaptive weapon
//   K-a   keys within max_keys and passive or triggered abilities within max_passive (word list tiers); primary_fire
//         only on a locked signature (the generator never sets it) with a key kind, on a card with a primary weapon
//   K-c   no seat holds more than max_keys_per_seat keys; key-bound movement sits with the driver
//   K-d   a key-bound mobility trait only where an ability on the card implies it
//   K-g   balance.keys is the key count
//   A5    every weapon and ability sits on a seat the card has; the driver owns every ability but the commander's one
//         (the last extra that brings no movement key, defaults.seats.driver_keeps_movement, else the signature on the
//         same terms); the gunner owns the secondary weapon; the primary weapon's seat follows
//         the solo fallback (defaults.primary_weapon_seat); partial for conditional and second-form weapons (the sheet
//         names no owner: only that the seat exists); every body-aim weapon sits on the driver's seat
//   C4    every operating seat (defaults.seats.operating) owns a weapon or an ability
//   HC1   no card weapon has a trait the hard-control list keeps off card weapons (weapon-trait:stun)
//   HC2   a stun-class ability is at least the class's min_tier, its entry's text tier and its variant's min_tier;
//         HC6 a latch is held to its class's min_tier (t1), so it may come at T1, with its escape (HC4)
//   HC3   a stun-class ability has a kind that uses a key and the hard-control cooldown (medium or long; per-life for an
//         ultimate, rules.cooldowns.hard_control*); A4 holds a latch ability with a key kind to the same cooldowns
//   HC4   no listed variant whose escape is null; every hard-control ability's escape line (as_target[escape]) and the
//         fixed latch line for an attach delivery are in text.how_it_plays.as_target
//   HC7   every card weapon of a listed family (cryo, emp, psionic, magnetic) has its fixed escape line in as_target
//   N2    at least one countered_by link some rollable card can satisfy (worked out from the data here: N3); no link
//         that no card can satisfy is kept
//   N4    countered_by and counters are the abilities' links, the signature's first, then the derived links (damage types
//         strong against the armour class, nature or armour models; the flier's hits link; class:aircraft when no weapon
//         hits air; no damage link the card's nature is immune to; in counters the strong_vs of the weapons' damage
//         types, the primary weapon's first, conditional weapons at the place of their adaptive weapon, none for a
//         second form's weapon, and a kind of target only when that weapon can hit it); no repeats, in that order, the
//         first 5
//   N5    no link in counters names what a link in countered_by on the card names, the same term or a range that shares a
//         rank with it (defaults.matchup_lists.never_both); the next counter takes its place
//   M1    every strength and weakness comes from an ability's block (a variant's overrides replace it) or from a part
//         (M5), all of the abilities' are there when they are 5 or fewer, and no entry stands twice
//   M3    a strength pairs with a weakness of the same ability: in order, a further strength with the last weakness
//   M4    at most 5 entries in each of the four matchup lists (defaults.matchup_lists), the signature's first, then each
//         extra ability's in the abilities' order
//   M5    behind them the parts' lines (the word lists' brings, word for word): a part's strength and weakness together
//         and paired with each other, no part in a list that holds more than defaults.matchup_lists.parts.fill entries,
//         and fewer weaknesses than that only when no part can speak any more. Which parts speak is the dice's choice,
//         which this checker does not judge
//   M6    no line of a part that the card does not have or that must stay silent: a weapon it has only some of the time,
//         anything but the repair line of a weapon that only heals, a link on one of the two lists already, or a strength
//         that names what counters the card or beats it (parts.beats)
//   C1    the number of mobility traits, armour models and weapon traits (every weapon) is one that rules.counts gives a
//         weight, and none is listed twice
//   C3    exactly one 'who gets out' outcome, at most one 'what is left' outcome, no pair from never_together
//   S7    bail-out or pilot-eject only for a crewed machine; solo fallback only on a multi-seat crew; body count (squad 2
//         to 5, else 1, counts.body_count); passengers only when an ability implies or requires them, seats within the
//         size's cap, the kind by defaults.passengers.kinds; nature by defaults.nature (an entry whose nature the word
//         list does not allow for the card's class is passed over); availability gates
//         (counts.availability: min_spice, min_tier); unarmed only for the listed primary roles and signature
//         categories; a secondary weapon always with a gunner seat; a resource only when an ability implies or requires
//         it; the number of sensor traits (counts.sensor_traits), none twice
//   G5/T6 every part with a rarity is at the spice gate (effective rarity: class_rarity replaces, else a favoured part or
//         a pattern's flavour_lean counts one step more common), unless it is locked, is the input class, or meets a
//         need of the inputs or locks (a role's word-list requires and role fit, what a locked or needed pattern implies
//         and requires or lists as a link, what the other locked parts require) that no part at the gate on the card
//         meets; with nothing locked, some class at the gate that can hold the input role always fits; on a card with
//         locks a mobility, body, size or weapon family above the gate stands only when no part at the gate would have
//         fitted in its place (fitInPlace: G1 against what the earlier steps and the locks set)
//   S4/G6 below avoided_until_spice no part the flavour avoids, unless locked or needed as above
//   S6    every variant's min_spice is at most the spice, unless the ability is locked, or its pattern is needed and no
//         variant of it within the spice fits the card's class, tier, free keys and free places for a passive one (then
//         the least rare: defaults.spice_fallback; a variant fits when the class and the places left can also meet what it
//         requires, and it excludes nothing that a source of a remix gives); on a card with locks or a remix a rolled primary role counts as such a need
//   G10   handling is the mobility's default_handling (second form too)
//   G11   a weapon's range is its family's default_range, or a range a pattern on the card implies or requires
//   G12   damage and delivery are the family's default or allowed ones (or implied); the mount is one the body allows;
//         can_target is every type the family and delivery allow (source-only types left out; high air through the
//         anti-air trait on a family that reaches low air); partial: the adaptive family has no default or allowed
//         damage, delivery or range, so those are not judged on it
//   G13   every role the card holds fits (rules.role_fit: a pattern, any link, all links; assault's range is read on the
//         primary weapon); G14 secondary roles are not the primary role and not repeated
//   B1-B3 power, complexity and cost band recomputed by the points method (rules.points); the flags are exactly the
//         warn flags that apply: cost-outside-tier (tier_bands) and off-flavour (an avoided part)
//   T-a   no word of the working name or of the signature's name word is a word of a real name (unit, faction, game
//         title, example unit names, the units' weapon names, the example games' titles); no bank word is a whole
//         source term; neither name equals a real name or a source term; a locked name is read as well
//   T-b   no text field names a real game, franchise, faction or unit, a short form of a game title, or the word wiki
//         (reading in buildTextCheck: whole names, a name of several words when written as a name, a single plain
//         word only in mid-sentence; in an example's name each bracketed part, and the part before a colon, is a name
//         of its own; our own words (the word lists' labels, pattern names, flavour words, class nouns) never). In every
//         field but the two names, the controls and the pitch's opening words also a real name in short form: any word
//         with a capital in the middle of a sentence, a word of a real name at its start when our texts never write it
//         in lower case, and an abbreviation with full stops. Counted in December 2026: of the 2,719 distinct pattern
//         lines a card can show it flags 215; 115 of them pass once the named brackets are left out, 100 never show
//   T-c   a pattern's line fits the card (checked with S11, in shownLine, userLine and summaryLine): bracketed parts
//         that name a real thing (the T-b reading) are left out; an as_user line or a variant's summary that tells of
//         the ability's key stands only on an ability with a key and names the key the card uses ("the key" and "a key"
//         too); an ability without a key first takes the lines that say so; a line that says what unit you buy holds
//         only words that fit (texts.unit_words, and armed or unarmed); and, on the ability itself, no kind without a
//         key on a variant whose summary tells of one while it has a kind that uses a key
//   W3    the workshop's parts (section 19), on a card with a build: each place once, a part of that place, no more parts
//         than the most. With the request known: as many as asked (else the default), or as many as the unit has places for
//   W4    no more extra guns than the most; build.guns counts every weapon, a pair as two; only a gun says who fires it.
//         With the request known: as many guns as asked (else by the number of parts and the class, none on an unarmed
//         unit), and as many of them by themselves as asked (else all)
//   W5    a sentence about a pair names two different pieces that are on the unit
//   W6    at most one rule-breaker. With the request known, and none picked, swapped or taken off: none where the chance is
//         0 in 100, one where it is 100
//   W7    a part's texts, cost and picture are the data's (a gun you fire has its own two texts), and the costs add up
//   W8    the cost bands and the power hint follow from the price, the guns, the parts and the rule-breaker
//   W10   every part, and both parts of the first rank, suit the unit's class, base and body; the way to fire is one of the
//         main weapon's family; the place has the name it has on this class and body
//   W12   no text of the workshop names a real thing (the T-b reading, lists only)
//   RM1   a remix has two or three sources (rules.defaults.remix.sources), each a researched unit or a pattern a card can
//         use, none twice
//   RM2   a pattern gives an ability only; one source at most gives the body, and one the main weapon
//   RM3   what remix_parts says is on the card: the body is the unit's class, what it moves on and its body plan (the last
//         two unless the word lists keep them from the class); the main weapon is the family of the unit's first weapon
//         that a card can have, or another weapon has it when the main one is adaptive; an ability is the pattern, or one
//         of the unit's. In G5 and S6 what a source gives counts as chosen
//   RM6   remix_of and remix_parts name the same sources in the same order; with the request known, those of the request,
//         with what was asked of each, and none on a card without a remix
//   S11   each text field is what the templates of texts.json build from the card and the data: name (a locked name may
//         have any style), pitch with its exact cut (cutPitch), signature name (no word of the working name) and effect,
//         team-play hook and its text, as_user, as_target, teammates, tells, matchup reasons, counterplay, the
//         inspiration's patterns, and the controls: exactly one entry per bound input, with its seat, input (K-f and
//         section 18: abilityInputs) and action. Where a pattern line fails T-b or T-c, exactly its fallback: the next
//         passing line of the same field that the card does not show yet, or the neutral sentence. When the signature has
//         one passing counterplay line for both its places, the neutral sentence may stand second or be left out
//
// Could not check (the sheet does not say enough, or the card does not hold it):
//   - I2, G7, T1, T2: rebuilding a card from its seed needs the generator; the card's id is a hash of an unknown key.
//   - Locks: whether a locked part still has the value it was locked with (the card names the part, not the value; the
//     t6 run of scripts/cross-check.mjs compares it). A locked part is exempt from the spice and avoided-part gates only.
//   - The odds: that a thing is rolled as often as the rules say (tests/core-measured.test.mjs measures that).
//   - G16 and A6's lower bound: whether a smaller count was all that fitted.
//   - G13's "the signature when one fits", HC5 ("kept short", in the variant's own text), A11's likeness test.
//   - G5 beyond the parts named above: an outcome, a weapon mount or an ability above the gate passes when it meets a need
//     that nothing at the gate on the card meets, though another one at the gate might have fitted.
//   - The order of the escape lines in as_target and of the entries in controls; how many of the signature pattern's
//     source units the inspiration takes (only a subset, at most texts' max).
//   - Who owns a conditional or a second-form weapon (only that the seat exists, and body-aim).
//   - T-a: game titles named only in the patterns' prose (no list exists in the data; the example games' titles are
//     used, and for T-b their franchises too). T-b: a single plain word that is also a real name (Spy, Engineers,
//     Generals) at the start of a sentence, unless our own text never uses the word in lower case.
//   - The adaptive family's damage, delivery and range (no default or allowed values in the data).
//   - W5: how well the parts match, and how many cards were looked at; W9: rebuilding a unit needs the generator (its
//     tests do that); W6: the odds between 0 and 100; W11: the sheet does not say what makes a unit big, fast or heavy.
//   - RM3: that an ability a source gives is an extra one only when it cannot be the signature; RM4: the odds; RM5: which
//     division of the sources was tried first.
//   - K2: whether a pattern's ability is a weapon at all (no pattern says so); only that the card has a primary weapon.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import Ajv2020 from 'ajv/dist/2020.js'
import addFormats from 'ajv-formats'
import { validate } from './validate.mjs'

export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// ==================================================================== loading
/** Reads everything the checker needs from the repository under `root`. */
export function loadCheckData(root = REPO_ROOT) {
  const at = p => path.join(root, ...p.split('/'))
  const exists = p => fs.existsSync(at(p))
  const rd = p => JSON.parse(fs.readFileSync(at(p), 'utf8'))
  const ls = d => (exists(d) ? fs.readdirSync(at(d)).filter(f => f.endsWith('.json')).sort() : [])

  const terms = {}
  for (const f of ls('data/vocab')) {
    const v = rd(`data/vocab/${f}`)
    terms[v.id] = Object.fromEntries(v.terms.map(t => [t.id, t]))
  }
  const patterns = {}
  for (const f of ls('data/patterns')) {
    const p = rd(`data/patterns/${f}`)
    patterns[p.id] = p
  }
  const registry = exists('data/pattern-registry.json') ? rd('data/pattern-registry.json').patterns : []
  const data = {
    root,
    terms,
    patterns,
    registryById: Object.fromEntries(registry.map(p => [p.id, p])),
    rules: rd('data/generator/rules.json'),
    names: rd('data/generator/names.json'),
    texts: rd('data/generator/texts.json'),
    games: exists('data/games.json') ? rd('data/games.json').games : [],
    units: ls('data/units').flatMap(f => rd(`data/units/${f}`).units || []),
    manifest: exists('data/manifest.json') ? rd('data/manifest.json') : null,
    refKinds: rd('schemas/common.schema.json')['x-ref-kinds'] || {},
    workshop: exists('data/workshop/parts.json') ? { rules: rd('data/workshop/rules.json'), parts: rd('data/workshop/parts.json'), words: rd('data/workshop/words.json') } : null,
    dataProblems: [],
  }

  // The card schema, compiled with the validator's Ajv setup (see scripts/validate.mjs, pass 1).
  const ajv = new Ajv2020({ allErrors: true, strict: true, strictRequired: false })
  addFormats(ajv)
  ajv.addKeyword({
    keyword: 'x-vocab',
    schemaType: 'string',
    errors: true,
    validate: function check(vocabId, value) {
      if (value === null || typeof value !== 'string') return true
      if (!terms[vocabId]) { check.errors = [{ message: `unknown vocabulary '${vocabId}'` }]; return false }
      if (!terms[vocabId][value]) { check.errors = [{ message: `'${value}' is not a term of vocabulary '${vocabId}'` }]; return false }
      return true
    },
  })
  for (const k of ['x-ref-kinds', 'x-provenance', 'x-required-unless', 'x-required-when']) {
    ajv.addKeyword({ keyword: k, schemaType: k === 'x-ref-kinds' ? 'object' : 'string' })
  }
  for (const f of ls('schemas')) ajv.addSchema(rd(`schemas/${f}`))
  data.validateCardSchema = ajv.getSchema('concept-card.schema.json')
  // The three generator files must pass their schema, or nothing below can be trusted (P1).
  const genSchema = ajv.getSchema('generator.schema.json')
  for (const [kind, doc] of [['rules', data.rules], ['names', data.names], ['texts', data.texts]]) {
    if (genSchema && !genSchema(doc)) {
      for (const e of genSchema.errors) data.dataProblems.push(`data/generator/${kind}.json: ${e.instancePath || '/'} ${e.message}`)
    }
  }
  for (const [pid] of Object.entries(data.rules.defaults?.adaptive?.when_links || {})) {
    if (!patterns[pid]) data.dataProblems.push(`rules defaults.adaptive.when_links names '${pid}', which is not a pattern`)
  }
  for (const e of data.rules.hard_control?.entries || []) {
    if (e.pattern && !patterns[e.pattern]) data.dataProblems.push(`rules hard_control names '${e.pattern}', which is not a pattern`)
  }
  for (const [role, f] of Object.entries(data.rules.role_fit || {})) {
    for (const id of f.patterns || []) if (!patterns[id]) data.dataProblems.push(`rules role_fit.${role} names '${id}', which is not a pattern`)
  }
  data.sameMechanic = sameMechanicPairs(data.rules)
  for (const pair of data.sameMechanic) for (const side of pair) if (!patterns[side.pattern]) data.dataProblems.push(`rules same_mechanic names '${side.pattern}', which is not a pattern`)

  data.names_ = buildNameCheck(data)
  data.textCheck = buildTextCheck(data)
  data.isSatisfiable = buildSatisfiable(data)
  return data
}

// ==================================================================== small helpers
const parseRef = ref => {
  const i = ref.indexOf(':')
  let rest = ref.slice(i + 1), cmp = null
  if (rest.startsWith('<=') || rest.startsWith('>=')) { cmp = rest.slice(0, 2); rest = rest.slice(2) }
  return { kind: ref.slice(0, i), cmp, id: rest }
}
const rank = (data, vid, id) => data.terms[vid]?.[id]?.rank
const tierRank = (data, t) => rank(data, 'tiers', t) ?? 0
const isKeyKind = (data, kind) => data.terms['ability-kinds']?.[kind]?.uses_key === true
const neverWith = (data, kind) => data.rules.defaults?.kind_never_with?.[kind] || []
// The weights of a count list (index = count) or a weight map: the counts or terms whose weight is above 0.
const positive = w => (Array.isArray(w) ? w.flatMap((x, i) => (x > 0 ? [i] : [])) : Object.keys(w || {}).filter(k => typeof w[k] === 'number' && w[k] > 0))
const label = (data, vid, id) => data.terms[vid]?.[id]?.label ?? id
const eqSet = (a, b) => a.length === b.length && [...a].sort().join('\u0000') === [...b].sort().join('\u0000')

/** A11's list, read in one place: each entry { a, b, verdict, note } as its two sides { pattern, variants }, where
 *  variants null means every variant of the pattern. Both verdicts keep a pair off one card. An entry without two
 *  sides is an error, never dropped in silence. */
export function sameMechanicPairs(rules) {
  return (rules.same_mechanic || []).map((e, i) => ['a', 'b'].map(k => {
    if (typeof e?.[k]?.pattern !== 'string') throw new Error(`rules same_mechanic/${i}: side ${k} names no pattern`)
    return { pattern: e[k].pattern, variants: e[k].variants ?? null }
  }))
}

/** The generator block of one ability: the pattern's block with its variant's overrides, as the validator reads them. */
function blockOf(data, patternId, variantId) {
  const p = data.patterns[patternId]
  if (!p?.generator) return null
  const v = variantId ? p.variants.find(x => x.id === variantId) : undefined
  const o = v?.overrides || {}
  const b = { ...p.generator }
  for (const [k, x] of Object.entries(o)) if (x !== undefined) b[k] = x
  return { ...b, _pattern: p, _variant: v }
}

/** Every weapon of a card with its path: primary, secondary, conditional, and second-form weapons. */
function weaponsOf(card) {
  const A = card.parts.armament, out = []
  if (A.primary) out.push({ w: A.primary, at: '/parts/armament/primary', slot: 'primary' })
  if (A.secondary) out.push({ w: A.secondary, at: '/parts/armament/secondary', slot: 'secondary' })
  ;(A.conditional || []).forEach((c, i) => out.push({ w: c.weapon, at: `/parts/armament/conditional/${i}/weapon`, slot: 'conditional', when: c.when }))
  ;(card.parts.modes || []).forEach((m, i) => (m.armament || []).forEach((w, j) => out.push({ w, at: `/parts/modes/${i}/armament/${j}`, slot: 'mode', mode: m })))
  return out
}

// A profile is the flat set of parts typed links are matched against, as scripts/validate.mjs builds it for a card.
function profileOf(card) {
  const p = card.parts
  const weapons = [p.armament.primary, p.armament.secondary, ...(p.armament.conditional || []).map(x => x.weapon)].filter(Boolean)
  return {
    class: p.class, tier: p.tier, cost: card.balance?.cost_band, nature: p.nature, availability: p.availability,
    roles: [p.roles.primary, ...(p.roles.secondary || [])],
    mobility: p.mobility.base, handling: p.mobility.handling, traits: p.mobility.traits || [], speed: p.mobility.speed,
    body: p.body.plan, size: p.body.size, armour: p.armour.class, armourModels: p.armour.models || [],
    sight: p.sensors?.sight, sensors: p.sensors?.traits || [],
    crew: p.crew.model, passengers: p.crew.passengers?.seats || 0, resources: p.resource ? [p.resource] : [],
    weapons, patterns: [p.signature, ...(p.abilities || [])].map(a => a.pattern),
  }
}
// What kind of target the card is (N1): the mobility's target type; a tiny or small ground unit counts as infantry.
function targetType(data, P) {
  const tt = data.terms.mobility?.[P.mobility]?.target_type
  if (tt === 'ground-vehicle' && (rank(data, 'sizes', P.size) ?? 9) <= 2) return 'infantry'
  return tt
}
function cmpRank(data, vid, have, cmp, want) {
  const a = rank(data, vid, have), b = rank(data, vid, want)
  if (cmp === '<=') return a <= b
  if (cmp === '>=') return a >= b
  return have === want
}
/** N1: does the card (as a profile) satisfy a typed link? The same matching as scripts/validate.mjs. */
function matches(data, ref, P) {
  const { kind, cmp, id } = parseRef(ref)
  const W = P.weapons
  switch (kind) {
    case 'class': return P.class === id
    case 'role': return P.roles.includes(id)
    case 'tier': return cmpRank(data, 'tiers', P.tier, cmp, id)
    case 'cost': return cmpRank(data, 'cost-bands', P.cost, cmp, id)
    case 'availability': return P.availability === id
    case 'damage': return W.some(w => w.damage === id)
    case 'armour-class': return cmpRank(data, 'armour-classes', P.armour, cmp, id)
    case 'armour-model': return P.armourModels.includes(id)
    case 'weapon': return W.some(w => w.family === id)
    case 'mobility': return P.mobility === id
    case 'mobility-trait': return P.traits.includes(id)
    case 'handling': return P.handling === id
    case 'body': return P.body === id
    case 'size': return cmpRank(data, 'sizes', P.size, cmp, id)
    case 'speed': return cmpRank(data, 'speed-bands', P.speed, cmp, id)
    case 'crew': return P.crew === id
    case 'passengers': {
      const n = Number(id)
      return cmp === '>=' ? P.passengers >= n : cmp === '<=' ? P.passengers <= n : P.passengers === n
    }
    case 'mount': return W.some(w => w.mount === id)
    case 'delivery': return W.some(w => w.delivery === id)
    case 'range': return W.some(w => w.range && cmpRank(data, 'range-bands', w.range, cmp, id))
    case 'weapon-trait': return W.some(w => (w.traits || []).includes(id))
    case 'target': return targetType(data, P) === id
    case 'hits': return W.some(w => (w.can_target || []).includes(id))
    case 'sight': return cmpRank(data, 'sight-bands', P.sight, cmp, id)
    case 'sensor': return P.sensors.includes(id)
    case 'nature': return P.nature === id
    case 'category': return P.patterns.some(pid => (data.patterns[pid] || data.registryById[pid])?.category === id)
    case 'resource': return P.resources.includes(id)
    case 'pattern': return P.patterns.includes(id)
    default: return false // immune: and unit: never match a card (N1)
  }
}

// ==================================================================== K-a, K-c, K-g: the key count, in one place
/**
 * The keys of a card (K-a), per seat (K-c), and its passive or triggered abilities.
 * A key: an ability whose kind uses a key, a key-bound mobility trait, the secondary weapon. A key-bound trait that a
 * key ability on the card implies is the same button as that ability and counts once (K1, answered A; the validator
 * counts it so). A signature that is the card's primary weapon, fired with primary fire (primary_fire), is not a key
 * (K2, answered A).
 */
const onPrimaryFire = p => p.signature.primary_fire === true && !!p.armament.primary
export function countKeys(card, data) {
  const p = card.parts
  const abil = [p.signature, ...(p.abilities || [])]
  const perSeat = {}
  const add = seat => { perSeat[seat] = (perSeat[seat] || 0) + 1 }
  const sameButton = new Set()
  for (const a of abil) {
    if (!isKeyKind(data, a.kind)) continue
    for (const r of blockOf(data, a.pattern, a.variant)?.implies || []) if (r.startsWith('mobility-trait:')) sameButton.add(r.slice('mobility-trait:'.length))
  }
  let total = 0
  abil.forEach((a, i) => {
    if (isKeyKind(data, a.kind) && !(i === 0 && onPrimaryFire(p))) { total++; add(a.seat) }
  })
  // Movement traits sit with the driver (K-c).
  for (const t of p.mobility.traits || []) if (data.terms['mobility-traits']?.[t]?.uses_key && !sameButton.has(t)) { total++; add('driver') }
  if (p.armament.secondary) { total++; add(p.armament.secondary.seat) }
  return { total, perSeat, passives: abil.filter(a => !isKeyKind(data, a.kind)).length }
}

// ==================================================================== T-a: the name check
function nameTokens(s) {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[A-Za-z0-9]+/g) || []
}
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')
// The example games' titles as the patterns give them ('extra:Titanfall / Titanfall 2'); plain ids name games.json.
function exampleGameTitles(data) {
  const out = new Set()
  for (const p of Object.values(data.patterns)) {
    for (const x of [...(p.other_examples || []), ...(p.shooter_analogues || [])]) {
      if (typeof x.game === 'string' && x.game.startsWith('extra:')) for (const t of x.game.slice(6).split(' / ')) out.add(t.trim())
    }
  }
  return [...out]
}
/** T-a's sets: the words of real names, and the whole real names and source terms (normalised). */
function buildNameCheck(data) {
  const real = []
  for (const u of data.units) {
    real.push(u.name)
    for (const w of u.armament || []) if (w.name) real.push(w.name) // weapon names: added in step 3b (T-a)
  }
  for (const g of data.games) { real.push(g.title); for (const f of g.factions || []) real.push(f.name) }
  for (const p of Object.values(data.patterns)) for (const x of [...(p.other_examples || []), ...(p.shooter_analogues || [])]) if (x.unit) real.push(x.unit)
  real.push(...exampleGameTitles(data)) // game titles named in the patterns (T-a, step 3b)
  const sourceTerms = Object.values(data.patterns).flatMap(p => p.source_terms || [])
  return {
    realWords: new Set(real.flatMap(n => nameTokens(n).map(w => w.toLowerCase()).filter(w => w.length >= 3))),
    whole: new Set([...real, ...sourceTerms].map(norm).filter(Boolean)),
    sourceTerms: new Set(sourceTerms.map(norm).filter(Boolean)),
    count: { real: real.length, sourceTerms: sourceTerms.length },
  }
}

// ==================================================================== T-b: the text check
// Reading of T-b: a text names a real thing when it holds a whole real name (T-a's names plus franchises, the short
// forms of game titles and the word wiki). A name of several words counts when its words are capitalised as a name;
// a descriptive pseudo-faction such as 'Every side' does not. A single capitalised word counts in the middle of a
// sentence (plain words such as Spy or Engineers are common in lower case), and anywhere when our own texts never use
// the word in lower case (Dota, Tanya) or when it is written with inner capitals (StarCraft, WARDOGS).
// Capitals of our own that name nothing real (section 18); the tiers and the layout's inputs come from the data.
const NOT_NAMES = ['AI', 'EMP', 'HUD', 'RTS']
const SMALL_WORDS = new Set(['of', 'the', 'and', 'a', 'an', 'in', 'on', 'for', 'to', 'de', 's', 'vs'])
function textTokens(s) {
  const t = String(s).normalize('NFD').replace(/[̀-ͯ]/g, '')
  const out = []
  const re = /[A-Za-z0-9]+/g
  let m
  while ((m = re.exec(t))) {
    // A word starts a sentence after a full stop, '!', '?', a quote mark or a line break; after a letter, a number, a
    // comma, a colon, a semicolon, a bracket or a dash it does not (our texts go on in lower case after a colon).
    let j = m.index - 1
    while (j >= 0 && /[ \t]/.test(t[j])) j--
    out.push({ w: m[0], start: j < 0 || /[.!?"'“”‘’\n\r]/.test(t[j]) })
  }
  return out
}
function collectStrings(x, out, skip) {
  if (typeof x === 'string') out.push(x)
  else if (Array.isArray(x)) for (const v of x) collectStrings(v, out, skip)
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (!skip.has(k)) collectStrings(v, out, skip)
  return out
}
function buildTextCheck(data) {
  const names = []
  // A name in brackets ('Air Force General (Malcolm Granger)', 'Mobile EMP (GDI, Firestorm)') counts as a name of its
  // own, also when it is one word ('(Marines)'); a gloss in lower case ('(morph)') is dropped by the rules for one word.
  const addName = s => {
    if (typeof s !== 'string') return
    names.push(s.replace(/\([^)]*\)/g, ' ').replace(/["“”]/g, ' ').trim())
    for (const m of s.matchAll(/\(([^)]*)\)/g)) for (const part of m[1].split(/[,;]/)) if (nameTokens(part).length) names.push(part.trim())
  }
  for (const u of data.units) addName(u.name)
  for (const g of data.games) {
    addName(g.title)
    addName(g.franchise)
    for (const f of g.factions || []) addName(f.name)
    // short forms of the title: its parts around ':', '(', ')', '/' and ' - '
    for (const part of g.title.split(/[:()/]| - /)) addName(part.trim())
  }
  for (const p of Object.values(data.patterns)) {
    for (const x of [...(p.other_examples || []), ...(p.shooter_analogues || [])]) {
      addName(x.unit)
      addName(x.franchise)
      // an example such as 'Swarm Host (Zerg): Spawn Locusts' names a unit before the colon (section 18)
      if (typeof x.unit === 'string' && x.unit.includes(':')) addName(x.unit.replace(/\([^)]*\)/g, ' ').split(':')[0])
    }
  }
  for (const t of exampleGameTitles(data)) { addName(t); for (const part of t.split(/[:()/]| - /)) addName(part.trim()) }
  // Our own texts, to tell plain words from names: every word they use in lower case.
  const corpus = []
  const skip = new Set(['other_examples', 'shooter_analogues', 'source_terms', 'sources', 'seen_in', 'aliases', 'name', 'review'])
  for (const p of Object.values(data.patterns)) collectStrings(p, corpus, skip)
  for (const tm of Object.values(data.terms)) for (const t of Object.values(tm)) collectStrings([t.description, t.label], corpus, skip)
  collectStrings(data.texts, corpus, new Set())
  const lower = new Set(corpus.flatMap(s => nameTokens(s)).filter(w => w === w.toLowerCase()))

  // Our own words are not real names in a text (sheet section 18): the labels of the word lists, the patterns' names,
  // and the flavour words and class nouns that the pitch writes. 'EMP' is a label of ours as well as a bracketed gloss.
  const own = new Set()
  for (const tm of Object.values(data.terms)) for (const t of Object.values(tm)) if (typeof t.label === 'string') own.add(t.label)
  for (const p of Object.values(data.patterns)) if (typeof p.name === 'string') own.add(p.name)
  for (const style of Object.values(data.names || {})) {
    if (!style || typeof style !== 'object') continue
    if (typeof style.flavour_word === 'string') own.add(style.flavour_word)
    for (const noun of Object.values(style.class_nouns || {})) if (typeof noun === 'string') own.add(noun)
  }
  const byFirst = new Map()
  const seen = new Set()
  for (const n of names) {
    if (own.has(n)) continue
    const toks = nameTokens(n)
    if (!toks.length || !toks.some(w => /[A-Za-z]/.test(w))) continue
    const key = toks.join(' ')
    if (seen.has(key)) continue
    let kind
    if (toks.length > 1) {
      // a name of several words: every word but the small ones capitalised (or a number)
      if (!toks.every(w => SMALL_WORDS.has(w) || /^[A-Z0-9]/.test(w))) continue
      kind = 'phrase'
    } else {
      const w = toks[0]
      if (w.length < 3 || !/^[A-Z]/.test(w)) continue
      kind = /[A-Z0-9]/.test(w.slice(1)) || !lower.has(w.toLowerCase()) ? 'proper' : 'plain'
    }
    seen.add(key)
    if (!byFirst.has(toks[0])) byFirst.set(toks[0], [])
    byFirst.get(toks[0]).push({ toks, kind, name: n })
  }
  // A real name in short form (section 18, the review passes): our texts are in sentence case, so a capitalised word in
  // the middle of a sentence names a real thing, also when no list holds it. At the start of a sentence a word of a real
  // name counts when our own texts never write it in lower case.
  const notNames = new Set([...NOT_NAMES, ...Object.keys(data.terms.tiers || {}).map(t => t.toUpperCase()), ...Object.values(data.rules.layout || {})])
  const nameWords = new Set(names.filter(n => !own.has(n)).flatMap(nameTokens).filter(w => w.length > 1 && /^[A-Z]/.test(w) && !lower.has(w.toLowerCase())))
  const shortForm = t => t.w.length > 1 && /^[A-Z]/.test(t.w) && !notNames.has(t.w) && (!t.start || nameWords.has(t.w))
  const cache = new Map()
  // The real things a text names. A line of a pattern is read with short forms; the names and the controls are not
  // (lists only): they are ours, and capitalised by design.
  function leaks(s, { listsOnly = false } = {}) {
    if (typeof s !== 'string' || !s) return []
    const key = `${listsOnly ? 'lists' : 'line'}|${s}`
    if (cache.has(key)) return cache.get(key)
    const toks = textTokens(s)
    const found = []
    toks.forEach((t, i) => {
      if (t.w.toLowerCase() === 'wiki') found.push('wiki')
      for (const ph of byFirst.get(t.w) || []) {
        if (ph.kind === 'plain' && t.start) continue
        if (ph.toks.every((w, k) => toks[i + k]?.w === w)) found.push(ph.toks.join(' '))
      }
      if (!listsOnly && shortForm(t)) found.push(t.w)
    })
    // letters with full stops between them are one word ('the M.A.D. version'), not single keys
    if (!listsOnly) for (const m of s.matchAll(/(?<![A-Za-z0-9.])[A-Z](?:\.[A-Z])+(?![A-Za-z0-9])/g)) found.push(m[0])
    const res = [...new Set(found)]
    cache.set(key, res)
    return res
  }
  return { leaks, size: seen.size }
}

// ==================================================================== N3: which links some card can satisfy
function buildSatisfiable(data) {
  const T = data.terms, R = data.rules
  const live = vid => Object.values(T[vid] || {}).filter(t => !t.source_only).map(t => t.id)
  const classes = live('classes')
  const forSomeClass = t => !t.classes || t.classes.some(c => classes.includes(c))
  const families = Object.values(T['weapon-families'] || {}).filter(t => !t.source_only && forSomeClass(t))
  const mobilities = Object.values(T.mobility || {}).filter(t => !t.source_only && forSomeClass(t))
  const hc = R.hard_control || {}
  const variantOffered = (p, v) => {
    const b = blockOf(data, p.id, v.id)
    if (!b || !(b.classes || []).some(c => classes.includes(c))) return false
    const e = hcEntry(data, p.id, v.id)
    if (e && e.escape === null) return false
    if (e && hc.classes?.[e.class]?.key_kinds_only && !b.kinds.some(k => isKeyKind(data, k))) return false
    return true
  }
  const placeable = Object.values(data.patterns).filter(p => p.generator && !['merged', 'rejected'].includes(p.status) && p.variants.some(v => variantOffered(p, v)))
  const blocks = placeable.flatMap(p => [p.generator, ...p.variants.map(v => v.overrides || {})])
  const linksOf = k => blocks.flatMap(b => [...(b.implies || []), ...(b.requires || []).flat()]).filter(r => r.startsWith(`${k}:`)).map(r => parseRef(r).id)
  const neverOnWeapon = (hc.entries || []).filter(e => e.never_on_card_weapon && e.term?.startsWith('weapon-trait:')).map(e => e.term.split(':')[1])
  const targets = new Set(mobilities.map(m => m.target_type).filter(Boolean))
  if (mobilities.some(m => m.target_type === 'ground-vehicle')) targets.add('infantry')
  const hits = new Set(families.flatMap(f => f.allowed?.['target-types'] || live('target-types')))
  if (families.some(f => (f.allowed?.['target-types'] || []).includes('low-air'))) hits.add('high-air') // the anti-air trait
  for (const t of Object.values(T['target-types'] || {})) if (t.source_only) hits.delete(t.id)
  // cost: the sums the points method can reach (B3)
  const ptsCost = placeable.map(p => patternPoints(data, p, 'active').cost - (R.points?.cost?.ability_minus ?? 0))
  const partsMax = ['tier', 'armour_class', 'speed', 'best_weapon_range', 'size', 'secondary_weapon', 'availability', 'passenger_seats']
    .reduce((s, k) => { const x = R.points?.parts?.[k]?.cost; return s + (typeof x === 'number' ? x : Math.max(0, ...Object.values(x || {}))) }, 0)
  const maxAbilities = Math.max(...Object.values(R.counts?.abilities || { t: [0, 1] }).map(w => Math.max(...positive(w))))
  const costMin = Math.min(...ptsCost), costMax = [...ptsCost].sort((a, b) => b - a).slice(0, maxAbilities).reduce((s, x) => s + x, 0) + partsMax
  const bands = Object.entries(R.points?.cost_bands || {}).filter(([, b]) => b.min <= costMax && (b.max === undefined || b.max >= costMin)).map(([id]) => id)
  const maxSeats = Math.max(0, ...Object.values(R.defaults?.passengers?.caps || {}))
  const vals = {
    class: classes, tier: live('tiers'), cost: bands, availability: live('availability'),
    damage: [...new Set(families.flatMap(f => [f.default_damage, ...(f.allowed?.['damage-types'] || [])]).filter(Boolean))],
    'armour-class': live('armour-classes'), 'armour-model': Object.values(T['armour-models'] || {}).filter(forSomeClass).map(t => t.id),
    weapon: families.map(f => f.id), mobility: mobilities.map(m => m.id), 'mobility-trait': live('mobility-traits'),
    handling: [...new Set(mobilities.map(m => m.default_handling).filter(Boolean))], // G10
    body: Object.values(T.bodies || {}).filter(t => !t.source_only && forSomeClass(t)).map(t => t.id), size: live('sizes'),
    speed: [...new Set(mobilities.flatMap(m => m.allowed?.['speed-bands'] || []))], crew: live('crew-models'), mount: live('aim-models'),
    delivery: [...new Set([...families.flatMap(f => [f.default_delivery, ...(f.allowed?.['weapon-delivery'] || [])]), ...linksOf('delivery')].filter(Boolean))],
    range: [...new Set([...families.map(f => f.default_range), ...linksOf('range')].filter(Boolean))], // G11
    'weapon-trait': live('weapon-traits').filter(t => !neverOnWeapon.includes(t)), // HC1
    target: [...targets].filter(t => live('target-types').includes(t)), hits: [...hits],
    sight: live('sight-bands'), sensor: Object.values(T['sensor-traits'] || {}).filter(forSomeClass).map(t => t.id), nature: live('nature'),
    category: [...new Set(placeable.map(p => p.category))], resource: [...new Set(linksOf('resource'))], pattern: placeable.map(p => p.id),
  }
  const ranked = { tier: 'tiers', cost: 'cost-bands', 'armour-class': 'armour-classes', size: 'sizes', speed: 'speed-bands', range: 'range-bands', sight: 'sight-bands' }
  function sat(ref, depth = 0) {
    const { kind, cmp, id } = parseRef(ref)
    if (kind === 'passengers') {
      const n = Number(id)
      return Array.from({ length: maxSeats + 1 }, (_, i) => i).some(i => (cmp === '>=' ? i >= n : cmp === '<=' ? i <= n : i === n))
    }
    if (kind === 'role') {
      const t = T.roles?.[id]
      if (!t || depth > 2) return !!t
      if (t.classes && !t.classes.some(c => classes.includes(c))) return false
      if (!(t.requires || []).every(g => g.some(r => sat(r, depth + 1)))) return false
      const f = R.role_fit?.[id]
      if (f?.patterns && !f.patterns.some(pid => vals.pattern.includes(pid))) return false
      if (f?.any && !f.any.some(r => sat(r, depth + 1))) return false
      if (f?.all && !f.all.every(r => sat(r, depth + 1))) return false
      return true
    }
    const list = vals[kind]
    if (!list) return false // immune:, unit: and unknown kinds never match a card
    if (ranked[kind] && cmp) return list.some(v => cmpRank(data, ranked[kind], v, cmp, id))
    return list.includes(id)
  }
  const cache = new Map()
  return ref => { if (!cache.has(ref)) cache.set(ref, sat(ref)); return cache.get(ref) }
}

// ==================================================================== hard control (section 6)
function hcEntry(data, patternId, variantId) {
  for (const e of data.rules.hard_control?.entries || []) {
    if (e.pattern !== patternId) continue
    if (e.variants === 'all' ? !(e.except || []).includes(variantId) : (e.variants || []).includes(variantId)) return e
  }
  return null
}

// ==================================================================== B1-B3: the points method (section 10)
function patternPoints(data, p, kind) {
  const PT = data.rules.points.pattern
  let pts
  if (PT.stored_wins && p.generator?.points) pts = { ...p.generator.points }
  else {
    const get = (o, dotted) => dotted.split('.').reduce((x, k) => x?.[k], o)
    const power = PT.scale[get(p, PT.power)] ?? 0
    const round = PT.cost_rounding === 'up' ? Math.ceil : Math.floor
    pts = { cost: round(power / PT.cost_divisor), power, complexity: PT.scale[get(p, PT.complexity)] ?? 0 }
  }
  if (kind === 'ultimate') pts.power = Math.min(PT.max, pts.power + PT.ultimate_bonus)
  return pts
}
/** The balance block a rolled card must carry (B1 to B3), from its parts. */
export function computeBalance(card, data) {
  const PT = data.rules.points, p = card.parts, A = p.armament
  const weapons = [A.primary, A.secondary, ...(A.conditional || []).map(c => c.weapon)].filter(Boolean)
  const best = weapons.map(w => w.range).filter(Boolean).sort((a, b) => rank(data, 'range-bands', b) - rank(data, 'range-bands', a))[0]
  const val = (part, score, term) => {
    const x = PT.parts?.[part]?.[score]
    if (typeof x === 'number') return term ? x : 0
    return (term && x?.[term]) || 0
  }
  const parts = score => val('tier', score, p.tier) + val('armour_class', score, p.armour.class) + val('speed', score, p.mobility.speed) + val('best_weapon_range', score, best) +
    val('size', score, p.body.size) + val('secondary_weapon', score, !!A.secondary) + val('availability', score, p.availability) +
    val('passenger_seats', score, !!p.crew.passengers)
  const abil = [p.signature, ...(p.abilities || [])]
  const pts = abil.map(a => (data.patterns[a.pattern]?.generator ? patternPoints(data, data.patterns[a.pattern], a.kind) : { cost: 0, power: 0, complexity: 0 }))
  const clamp = (v, s) => Math.max(s.min, Math.min(s.max, v))
  const keys = countKeys(card, data).total
  const seats = (data.terms['crew-models'][p.crew.model]?.seats || []).filter(s => (data.rules.defaults.seats?.operating || []).includes(s)).length
  const C = PT.complexity
  const power = clamp(pts.reduce((s, x) => s + x.power - PT.power.ability_minus, 0) + parts('power'), PT.power)
  const complexity = clamp(pts.reduce((s, x) => s + x.complexity - C.ability_minus, 0) + keys * C.per_key + seats * C.per_operating_seat +
    (p.crew.model === 'squad' ? C.squad : 0) + ((p.modes || []).length ? C.second_form : 0) + parts('complexity'), C)
  const cost = pts.reduce((s, x) => s + x.cost - PT.cost.ability_minus, 0) + parts('cost')
  const band = Object.entries(PT.cost_bands).find(([, b]) => cost >= b.min && (b.max === undefined || cost <= b.max))?.[0]
  return { power, complexity, cost, cost_band: band, keys }
}

// ==================================================================== text helpers (section 11)
const firstSentence = s => { const m = String(s).match(/^.*?[.!?](?=\s|$)/s); return m ? m[0] : String(s) }
/** T-c: a pattern's line as a card shows it: without the bracketed parts that name a real thing, and without the note
 *  that a matchup was reasoned ("Reasoned: ..." or "(reasoned from ...)"). */
export function shownLine(data, line) {
  const note = part => /^\(reasoned(?![a-z])/i.test(part.trim())
  const s = String(line ?? '').trim().split(/\s*(\([^()]*\))/).map((part, i) => (i % 2 && (note(part) || data.textCheck.leaks(part).length) ? '' : (i % 2 ? ` ${part}` : part))).join('')
  if (!s.startsWith('Reasoned: ')) return s.trim()
  const rest = s.slice('Reasoned: '.length).trim()
  return rest.charAt(0).toUpperCase() + rest.slice(1)
}
const shownLines = (data, lines) => (lines || []).map(l => shownLine(data, l))
// T-c: what a sentence says about the weapons of the unit you buy (section 18, the review passes), and whether the card
// fits it. The other words and the parts they need are data (texts.unit_words).
const ARMED_WORDS = [
  { re: /\b(no gun|no real weapon|little or no gun|little or no weapon|unarmed)\b/i, fits: P => !P.weapons.length },
  { re: /\b(as well as a weapon|modest weapon|main weapon|default weapon)\b/i, fits: P => P.weapons.length > 0 },
]
/** T-c: an as_user line as it reads for one ability of a card (the key it names is the ability's), or null when the
 *  line does not fit the card. `profile` is the card's, `key` the input the card binds the ability to (null: none). */
export function userLine(data, line, { profile, key }) {
  const ownKey = /\b(press|pressing|hold|tap|with)( Q| Space| left mouse)(?![A-Za-z0-9])/gi
  const tellsOfKey = ownKey.test(line) || /\bthe key\b/i.test(line) || /^press(?![a-z])/i.test(line)
  if (key === null ? tellsOfKey : /\bno key\b/i.test(line)) return null
  const words = Object.keys(data.texts.unit_words || {}).sort((a, b) => b.length - a.length)
  for (let s of String(line).split(/(?<=[.!?])/)) {
    if (!/\byou buy an? /i.test(s)) continue
    s = s.split(/\bsuch as\b/)[0]
    if (ARMED_WORDS.some(w => w.re.test(s) && !w.fits(profile))) return null
    for (const w of words) {
      const parts = ` ${s} `.split(new RegExp(`(?<![A-Za-z0-9])${w}(?![A-Za-z0-9])`))
      if (parts.length === 1) continue
      if (!data.texts.unit_words[w].some(l => matches(data, l, profile))) return null
      s = parts.join(' ')
    }
  }
  return key === null ? line : line.replace(ownKey, `$1 ${key}`).replace(/\b(press|pressing|hold|holding|tap|with) the key\b/gi, `$1 ${key}`)
}
/** T-c: does a variant's summary tell of a key? It does not when it says 'no key' or 'by itself'. */
export function summaryTellsOfKey(summary) {
  const s = String(summary ?? '')
  if (/\bno key\b|\bby itself\b/i.test(s)) return false
  return /^(press|tap)\b/i.test(s) || /\bthe key\b/i.test(s) || /\bQ\b/.test(s) || /\b(on|press|hold) a key\b/i.test(s)
}
/** T-c: a variant's summary as a card shows it: brackets that name a real thing left out, and in one that tells of a
 *  key the key the card uses. null when it can't be shown (an ability without a key). */
function summaryLine(data, summary, key) {
  const s = shownLine(data, summary)
  if (!summaryTellsOfKey(s)) return s
  return key === null ? null : s.replace(/\bQ\b/g, key).replace(/\b(the|a) key\b/gi, key)
}
/**
 * The pitch's cut (section 11 and section 18). `head` is the opening words up to and with the colon. In order:
 *  - after the last whole word that fits; a closing bracket right after it stays when it fits too;
 *  - when that leaves a clause unfinished (no mark follows, or a bracket is still open), back to the last comma,
 *    semicolon, colon or bracket. Both conditions hold for the new end too: while a bracket is still open there, or fewer
 *    than three words stand between that mark and the one before it, on to the one before. A mark right behind the cut
 *    counts as the last one. Never into the opening, never below half the length. The mark goes, a closing bracket stays;
 *  - an article, a preposition or a joining word at the end goes.
 */
const DANGLING = new Set('a an the of to from for with without and or but as at in on by after before into onto over under until while when that which its their your'.split(' '))
export function cutPitch(full, head, max) {
  if (full.length <= max) return full
  let end = 0
  for (const m of full.matchAll(/[^\s,;:()[\]]*[^\s,;:()[\].!?]/g)) if (m.index + m[0].length <= max) end = m.index + m[0].length
  if (/[)\]]/.test(full[end]) && end < max) end++
  const open = to => (full.slice(0, to).match(/[([]/g) || []).length > (full.slice(0, to).match(/[)\]]/g) || []).length
  if (open(end) || !(/[)\]]/.test(full[end - 1]) || /^[.!?]*$/.test(full.slice(end)))) {
    // the marks the cut may go back to, the last one first: { at, to: where the pitch would end }
    const marks = [...full.slice(0, end).matchAll(/[,;:()[\]]/g)].map(m => ({ at: m.index, to: /[)\]]/.test(m[0]) ? m.index + 1 : m.index }))
      .filter(m => m.at >= head.length && m.to >= max / 2).reverse()
    if (/^[.!?]*[,;:]/.test(full.slice(end))) marks.unshift({ at: end, to: end }) // the clause is whole, but it may be a loose word
    if (marks.length) {
      const words = (a, b) => full.slice(a.at + 1, b.at).split(/\s+/).filter(Boolean).length
      let k = 0
      while (marks[k + 1] && (open(marks[k].to) || words(marks[k + 1], marks[k]) < 3)) k++
      end = marks[k].to
    }
  }
  const words = full.slice(0, end).replace(/[\s,;:([]+$/, '').split(' ')
  while (words.length && DANGLING.has(words.at(-1).toLowerCase())) words.pop()
  return words.join(' ').replace(/[\s,;:([]+$/, '')
}
// A field's lines with T-b applied: the line at the template's place if it passes, else the next line of the same field
// that passes and is not on the card yet (`used`), else the neutral sentence (section 18, the fallback of T-b).
const passingFrom = (data, lines, from, neutral, used = []) => shownLines(data, lines).slice(from).find(l => !data.textCheck.leaks(l).length && !used.includes(l)) ?? neutral
// Does `text` equal the components in order, each one of its accepted strings ('' = left out), joined by spaces?
function sequenceMatches(text, components) {
  const go = (rest, k) => {
    if (k === components.length) return rest === ''
    for (const opt of components[k]) {
      if (opt === '') { if (go(rest, k + 1)) return true; continue }
      if (rest === opt && go('', k + 1)) return true
      if (rest.startsWith(opt + ' ') && go(rest.slice(opt.length + 1), k + 1)) return true
    }
    return false
  }
  return go(text, 0)
}

// ==================================================================== the checks
/** The problems of one rolled card: [{ code, path, message }]. An empty list means the card passes. options.workshop: what
 *  the player asked of the workshop, and options.remix the remix that was asked for (null: none), when they are known. */
export function checkCard(card, data, { workshop, remix } = {}) {
  const out = []
  const add = (code, at, message) => out.push({ code, path: at, message })
  if (!data.validateCardSchema(card)) {
    for (const e of data.validateCardSchema.errors) {
      add('CS', e.instancePath || '/', `${e.message}${e.params?.allowedValues ? ' ' + JSON.stringify(e.params.allowedValues) : ''}`)
    }
    return out // the rule checks rely on the shape, as in the validator
  }
  const ctx = { ...context(card, data), asked: workshop, remix }
  for (const check of CHECKS) {
    try { check(ctx, add) } catch (e) { add('internal', '/', `the ${check.name} check stopped: ${e.message}`) }
  }
  return out
}

function context(card, data) {
  const p = card.parts
  const abil = [p.signature, ...(p.abilities || [])].map((a, i) => ({
    a, i, at: i === 0 ? '/parts/signature' : `/parts/abilities/${i - 1}`,
    pattern: data.patterns[a.pattern], block: blockOf(data, a.pattern, a.variant), hc: hcEntry(data, a.pattern, a.variant),
  }))
  return { card, data, p, abil, weapons: weaponsOf(card), P: profileOf(card), keys: countKeys(card, data), tier: tierRank(data, p.tier) }
}

// G8: the data version of the roll.
function checkDataVersion({ card, data }, add) {
  if (data.manifest && card.generator.data_version !== data.manifest.data_version) {
    add('G8', '/generator/data_version', `data version '${card.generator.data_version}' is not the data's '${data.manifest.data_version}' (data/manifest.json)`)
  }
}

// I1: a class, tier, flavour or role you choose is always used (the input role is the primary role, rolled at step 3).
function checkInputs({ card, p }, add) {
  for (const k of ['class', 'tier', 'flavour']) {
    if (card.inputs[k] != null && card.inputs[k] !== p[k]) add('I1', `/parts/${k}`, `the input ${k} '${card.inputs[k]}' was not used ('${p[k]}')`)
  }
  if (card.inputs.role != null && card.inputs.role !== p.roles.primary) add('I1', '/parts/roles/primary', `the input role '${card.inputs.role}' is not the primary role ('${p.roles.primary}')`)
}

// G1: a card part is a term a card can use. The validator reads this for typed links only; a term it does not know, or
// that breaks another rule of its own (class, tier, allowed, excluded), it reports itself.
function checkTerms({ data, p, abil, weapons }, add) {
  const use = (vid, id, at) => { if (id != null && data.terms[vid]?.[id]?.source_only) add('G1', at, `'${id}' of the list ${vid} is for research only, never on a card`) }
  const each = (vid, ids, at) => (ids || []).forEach((id, i) => use(vid, id, `${at}/${i}`))
  use('classes', p.class, '/parts/class')
  use('tiers', p.tier, '/parts/tier')
  use('faction-flavours', p.flavour, '/parts/flavour')
  use('nature', p.nature, '/parts/nature')
  use('availability', p.availability, '/parts/availability')
  use('roles', p.roles.primary, '/parts/roles/primary')
  each('roles', p.roles.secondary, '/parts/roles/secondary')
  for (const [m, at] of [[p.mobility, '/parts/mobility'], ...(p.modes || []).map((x, i) => [x.mobility, `/parts/modes/${i}/mobility`])]) {
    use('mobility', m.base, `${at}/base`)
    use('handling', m.handling, `${at}/handling`)
    use('speed-bands', m.speed, `${at}/speed`)
    each('mobility-traits', m.traits, `${at}/traits`)
  }
  use('bodies', p.body.plan, '/parts/body/plan')
  use('sizes', p.body.size, '/parts/body/size')
  use('armour-classes', p.armour.class, '/parts/armour/class')
  each('armour-models', p.armour.models, '/parts/armour/models')
  use('sight-bands', p.sensors.sight, '/parts/sensors/sight')
  each('sensor-traits', p.sensors.traits, '/parts/sensors/traits')
  use('crew-models', p.crew.model, '/parts/crew/model')
  use('solo-fallback', p.crew.solo_fallback, '/parts/crew/solo_fallback')
  use('resources', p.resource, '/parts/resource')
  each('on-death', p.on_death, '/parts/on_death')
  for (const { w, at } of weapons) {
    use('weapon-families', w.family, `${at}/family`)
    use('damage-types', w.damage, `${at}/damage`)
    use('aim-models', w.mount, `${at}/mount`)
    use('weapon-delivery', w.delivery, `${at}/delivery`)
    use('range-bands', w.range, `${at}/range`)
    each('weapon-traits', w.traits, `${at}/traits`)
    each('target-types', w.can_target, `${at}/can_target`)
  }
  for (const x of abil) {
    use('ability-kinds', x.a.kind, `${x.at}/kind`)
    use('cooldown-bands', x.a.cooldown, `${x.at}/cooldown`)
  }
}

// C1 and section 7's sensor row: how many traits and models a part holds, and none of them twice. The card schema has
// the same maxima; the lists here come from the rules file.
function checkCounts({ data, p, weapons }, add) {
  const C = data.rules.counts || {}
  const lists = [
    ['C1', p.mobility.traits, C.mobility_traits, '/parts/mobility/traits', 'mobility traits'],
    ['C1', p.armour.models, C.armour_models, '/parts/armour/models', 'armour models'],
    ['S7', p.sensors.traits, C.sensor_traits, '/parts/sensors/traits', 'sensor traits'],
    ...weapons.map(({ w, at }) => ['C1', w.traits, C.weapon_traits, `${at}/traits`, 'weapon traits']),
  ]
  for (const [code, have, weights, at, what] of lists) {
    const counts = positive(weights)
    if (counts.length && !counts.includes((have || []).length)) add(code, at, `${(have || []).length} ${what}; a card has ${counts.join(', ')}`)
    ;(have || []).forEach((t, i) => { if (have.indexOf(t) !== i) add(code, `${at}/${i}`, `'${t}' is listed twice`) })
  }
}

// A2, A4, A6, A7, A8, A11, A12, A13: the abilities and their patterns; K-a and T-c where they speak of an ability's kind.
function checkAbilities({ data, card, p, abil, P }, add) {
  const R = data.rules
  const switches = R.switches || {}, on = card.switches || []
  on.forEach((s, i) => { if (!Object.hasOwn(switches, s)) add('A13', `/switches/${i}`, `there is no switch '${s}' (rules switches)`) })
  for (const x of abil) {
    for (const [s, ids] of Object.entries(switches)) if (ids.includes(x.a.pattern) && !on.includes(s)) add('A13', `${x.at}/pattern`, `'${x.a.pattern}' needs the switch '${s}', which the card does not name`)
    if (x.a.variant == null) add('A2', `${x.at}/variant`, `a rolled card always has a variant (pattern '${x.a.pattern}')`)
    else if (x.pattern && !x.pattern.variants.some(v => v.id === x.a.variant)) add('A2', `${x.at}/variant`, `'${x.a.variant}' is not a variant of '${x.a.pattern}'`)
    // A12: a kind never goes with some parts: a unit that can only fly forward cannot deploy.
    for (const l of neverWith(data, x.a.kind)) if (matches(data, l, P)) add('A12', `${x.at}/kind`, `a '${x.a.kind}' ability never goes with ${l}, which the card has`)
    // K2 (section 18): only a signature you locked is fired with primary fire; never a passive or triggered one, never an
    // extra ability, never without a primary weapon.
    if (x.a.primary_fire === true) {
      const at = `${x.at}/primary_fire`
      if (x.i > 0) add('K-a', at, 'only the signature can be fired with primary fire')
      else {
        if (!isKeyKind(data, x.a.kind)) add('K-a', at, `a '${x.a.kind}' signature is not fired at all, so not with primary fire`)
        if (!p.armament.primary) add('K-a', at, 'fired with primary fire, but the card has no primary weapon')
        if (!(card.locks || []).includes('signature')) add('K-a', at, 'the generator never sets primary_fire by itself, and the signature is not locked')
      }
    }
    // T-c: a kind without a key does not go with a summary that tells of one, while the variant has a kind that uses one.
    const own = x.pattern?.variants.find(v => v.id === x.a.variant)
    if (own && !isKeyKind(data, x.a.kind) && summaryTellsOfKey(shownLine(data, own.summary)) && (x.block?.kinds || []).some(k => isKeyKind(data, k))) {
      add('T-c', `${x.at}/kind`, `the summary of '${x.a.pattern}' (${own.id}) tells of a key, so it takes a kind that uses one, not '${x.a.kind}'`)
    }
    if (x.hc) continue // the hard-control cooldown is checked with section 6
    if (isKeyKind(data, x.a.kind)) {
      const bands = positive(R.cooldowns?.[x.a.kind])
      if (!bands.includes(x.a.cooldown)) add('A4', `${x.at}/cooldown`, `a '${x.a.kind}' ability takes a cooldown of ${bands.join(' or ')}, not ${x.a.cooldown}`)
    } else if (x.a.cooldown !== null) add('A4', `${x.at}/cooldown`, `a '${x.a.kind}' ability takes no cooldown`)
  }
  // A6: never the same pattern twice; the total within the tier's counts.
  const ids = abil.map(x => x.a.pattern)
  ids.forEach((id, i) => { if (ids.indexOf(id) !== i) add('A6', `${abil[i].at}/pattern`, `pattern '${id}' is on the card twice`) })
  const counts = positive(R.counts?.abilities?.[p.tier])
  if (counts.length && abil.length > Math.max(...counts)) add('A6', '/parts/abilities', `${abil.length} abilities; a ${p.tier} card has at most ${Math.max(...counts)}`)
  // A7: conflicts_with, whichever side lists it.
  for (let i = 0; i < abil.length; i++) {
    for (let j = i + 1; j < abil.length; j++) {
      const [a, b] = [abil[i], abil[j]]
      if ((a.pattern?.generator?.conflicts_with || []).includes(b.a.pattern) || (b.pattern?.generator?.conflicts_with || []).includes(a.a.pattern)) {
        add('A7', b.at, `patterns '${a.a.pattern}' and '${b.a.pattern}' conflict`)
      }
      // A11: one mechanic under two names is treated like conflicts_with.
      for (const [s, t] of data.sameMechanic) {
        const on = (side, x) => side.pattern === x.a.pattern && (!side.variants || side.variants.includes(x.a.variant))
        if ((on(s, a) && on(t, b)) || (on(s, b) && on(t, a))) add('A11', b.at, `'${a.a.pattern}' and '${b.a.pattern}' are one mechanic under two names (rules same_mechanic)`)
      }
    }
  }
  // A8: an implied pattern is one of the card's extra abilities.
  for (const x of abil) {
    for (const r of x.block?.implies || []) {
      if (!r.startsWith('pattern:')) continue
      const id = r.slice('pattern:'.length)
      if (!abil.some(y => y.a.pattern === id)) add('A8', x.at, `'${x.a.pattern}' implies pattern '${id}', which is not one of the card's abilities`)
    }
  }
}

// K-a, K-c, K-d, K-g: the key budget.
function checkKeys({ data, card, p, abil, keys }, add) {
  const t = data.terms.tiers[p.tier] || {}
  if (keys.total > t.max_keys) add('K-a', '/balance/keys', `${keys.total} keys; a ${p.tier} card has ${t.max_keys}`)
  if (keys.passives > t.max_passive) add('K-a', '/parts/abilities', `${keys.passives} passive or triggered abilities; a ${p.tier} card has ${t.max_passive}`)
  if (card.balance.keys !== keys.total) add('K-g', '/balance/keys', `balance.keys says ${card.balance.keys}, the key count is ${keys.total}`)
  for (const [seat, n] of Object.entries(keys.perSeat)) {
    if (n > t.max_keys_per_seat) add('K-c', '/parts/crew/model', `the ${seat} seat holds ${n} keys; a seat holds at most ${t.max_keys_per_seat}`)
  }
  ;(p.mobility.traits || []).forEach((tr, i) => {
    if (!data.terms['mobility-traits']?.[tr]?.uses_key) return
    if (!abil.some(x => (x.block?.implies || []).includes(`mobility-trait:${tr}`))) {
      add('K-d', `/parts/mobility/traits/${i}`, `key-bound trait '${tr}' without an ability on the card that implies it`)
    }
  })
}

// A5, C4 and section 7's seat rows: who owns what.
function checkSeats({ data, p, abil, weapons }, add) {
  const D = data.rules.defaults
  const crew = data.terms['crew-models'][p.crew.model] || {}
  const seats = crew.seats || []
  const exists = [...seats, ...(p.crew.passengers ? [p.crew.passengers.kind] : [])]
  for (const { w, at } of weapons) {
    if (!exists.includes(w.seat)) add('A5', `${at}/seat`, `seat '${w.seat}' is not a seat of this card (${exists.join(', ')})`)
    // Body-aim is the driver's: the whole unit turns to aim (section 18). Every weapon, a second form's too.
    if (w.mount === 'body-aim' && w.seat !== 'driver') add('A5', `${at}/mount`, `a body-aim weapon sits on the driver's seat, not '${w.seat}'`)
  }
  // The driver owns every ability and weapon but what defaults.seats gives an operating seat: the commander one ability
  // (the last extra, or the signature when there is no extra), the gunner the secondary weapon (A5, C4). An ability that
  // brings a movement key is the driver's: the commander takes the last extra that brings none.
  const moves = x => D.seats?.driver_keeps_movement && (x.block?.implies || []).some(l => parseRef(l).kind === 'mobility-trait' && data.terms['mobility-traits'][parseRef(l).id]?.uses_key)
  const lastFree = abil.filter(x => x.i > 0 && !moves(x)).at(-1)
  const owner = new Map() // ability index or 'secondary-weapon' -> seat
  for (const s of seats.filter(x => (D.seats?.operating || []).includes(x))) {
    for (const slot of D.seats?.[s] || []) {
      if (slot === 'secondary-weapon') { owner.set(slot, s); break }
      if (slot === 'last-extra' && lastFree) { owner.set(lastFree.i, s); break }
      if (slot === 'signature' && !onPrimaryFire(p) && !abil.some(x => x.i === 0 && moves(x))) { owner.set(0, s); break }
    }
  }
  if (onPrimaryFire(p)) owner.set(0, p.armament.primary.seat) // K2: it is the primary weapon, so it sits where that sits
  for (const x of abil) {
    const want = owner.get(x.i) || 'driver'
    if (x.a.seat !== want) add('A5', `${x.at}/seat`, `this ability belongs to the ${want} seat, not '${x.a.seat}'`)
  }
  const A = p.armament
  if (A.primary) {
    const multi = (crew.max_players || 1) > 1
    const want = multi ? D.primary_weapon_seat?.[p.crew.solo_fallback] : 'driver'
    if (want && A.primary.seat !== want) add('A5', '/parts/armament/primary/seat', `the primary weapon belongs to the ${want} seat${multi ? ` (solo fallback ${p.crew.solo_fallback})` : ''}, not '${A.primary.seat}'`)
  }
  const gunner = owner.get('secondary-weapon')
  if (A.secondary) {
    const want = gunner || 'driver'
    if (A.secondary.seat !== want) add('A5', '/parts/armament/secondary/seat', `the secondary weapon belongs to the ${want} seat, not '${A.secondary.seat}'`)
  } else if (gunner && D.secondary_weapon?.always_with === gunner) add('S7', '/parts/armament/secondary', `a card with a ${gunner} seat always has a secondary weapon`)
  // C4: every operating seat owns a weapon or an ability.
  for (const s of seats.filter(x => (D.seats?.operating || []).includes(x))) {
    if (!weapons.some(x => x.w.seat === s) && !abil.some(x => x.a.seat === s)) add('C4', '/parts/crew/model', `the ${s} seat owns no weapon or ability (idle seat)`)
  }
}

// HC1 to HC4, HC7, and A4 for latches: hard control.
function checkHardControl({ data, card, p, abil, weapons, tier }, add) {
  const HC = data.rules.hard_control || {}, X = data.texts
  const asTarget = card.text.how_it_plays.as_target
  const need = [] // [code, path, line, what]
  const keptOff = (HC.entries || []).filter(e => e.never_on_card_weapon && e.term?.startsWith('weapon-trait:')).map(e => e.term.split(':')[1])
  const latchDelivery = (HC.entries || []).filter(e => e.term?.startsWith('delivery:') && e.escape_line)
  for (const { w, at } of weapons) {
    ;(w.traits || []).forEach((t, i) => { if (keptOff.includes(t)) add('HC1', `${at}/traits/${i}`, `weapon trait '${t}' is never rolled on a card weapon (a weapon has no cooldown)`) })
    for (const e of latchDelivery) if (w.delivery === e.term.split(':')[1]) need.push(['HC4', at, X.escapes?.[e.escape_line], `delivery '${w.delivery}'`])
    if ((HC.weapon_families?.families || []).includes(w.family)) need.push(['HC7', at, X.escapes?.[w.family], `a ${w.family} weapon`])
  }
  for (const x of abil) {
    if (!x.hc) continue
    const cls = HC.classes?.[x.hc.class] || {}
    const what = `'${x.a.pattern}' (${x.a.variant}, ${x.hc.class})`
    if (x.hc.escape === null) add('HC4', x.at, `${what} states no escape, so it is never offered`)
    if (cls.key_kinds_only && !isKeyKind(data, x.a.kind)) add('HC3', `${x.at}/kind`, `${what} takes a kind that uses a key, not '${x.a.kind}'`)
    const minTiers = [cls.min_tier, x.hc.min_tier, x.block?.min_tier].filter(Boolean)
    const needTier = minTiers.reduce((m, t) => Math.max(m, tierRank(data, t)), 0)
    if (tier < needTier) add('HC2', x.at, `${what} needs tier ${minTiers.find(t => tierRank(data, t) === needTier)} or higher`)
    if (isKeyKind(data, x.a.kind)) {
      const bands = positive(x.a.kind === 'ultimate' ? data.rules.cooldowns?.hard_control_ultimate : data.rules.cooldowns?.hard_control)
      if (!bands.includes(x.a.cooldown)) add(x.hc.class === 'stun' ? 'HC3' : 'A4', `${x.at}/cooldown`, `${what} takes a cooldown of ${bands.join(' or ')}, not ${x.a.cooldown}`)
    } else if (x.a.cooldown !== null) add('A4', `${x.at}/cooldown`, `a '${x.a.kind}' ability takes no cooldown`)
    if (x.hc.escape !== null && x.hc.escape !== undefined) need.push(['HC4', x.at, shownLine(data, x.pattern?.player_translation?.as_target?.[x.hc.escape]), what])
  }
  for (const [code, at, line, what] of need) {
    if (!line) continue
    if (!asTarget.includes(line)) add(code, '/text/how_it_plays/as_target', `the escape for ${what} (at ${at}) is missing: '${line}'`)
  }
}

/** N5: the ranks a link covers, as [lowest, highest]; null for a link of a kind without an order. */
const SCALE = { tier: 'tiers', cost: 'cost-bands', 'armour-class': 'armour-classes', size: 'sizes', speed: 'speed-bands', range: 'range-bands', sight: 'sight-bands' }
function span(data, ref) {
  const { kind, cmp, id } = parseRef(ref)
  const r = SCALE[kind] && rank(data, SCALE[kind], id)
  return r === undefined ? null : [cmp === '<=' ? -Infinity : r, cmp === '>=' ? Infinity : r]
}
function sameThing(data, a, b) {
  if (a === b) return true
  if (parseRef(a).kind !== parseRef(b).kind) return false
  const x = span(data, a), y = span(data, b)
  return !!x && !!y && Math.max(x[0], y[0]) <= Math.min(x[1], y[1])
}

// N2 and N4: the counter lists. Returns nothing; S11 for the reasons is checked here as well.
function expectedCounterLists(ctx) {
  const { data, p, abil, P, weapons } = ctx
  const D = data.rules.defaults, X = data.texts, T = data.terms
  const why = (rel, list) => (data.textCheck.leaks(shownLine(data, rel.why)).length ? X.neutral?.[list] : shownLine(data, rel.why))
  const by = []
  for (const x of abil) for (const rel of x.block?.countered_by || []) by.push({ ref: rel.ref, why: why(rel, 'countered_by'), src: x.i })
  for (const [dt, t] of Object.entries(T['damage-types'] || {})) {
    const names = (t.strong_vs || []).filter(l => {
      const { kind, id } = parseRef(l)
      if (!(D.derived_links?.damage_vs || []).includes(kind)) return false
      return (kind === 'armour-class' && id === p.armour.class) || (kind === 'nature' && id === p.nature) || (kind === 'armour-model' && (p.armour.models || []).includes(id))
    })
    if (names.length) by.push({ ref: `damage:${dt}`, why: X.derived_reasons?.damage, src: 'parts' })
  }
  const tt = targetType(data, P)
  if (D.derived_links?.flier_hits?.[tt]) by.push({ ref: D.derived_links.flier_hits[tt], why: X.derived_reasons?.[parseRef(D.derived_links.flier_hits[tt]).kind], src: 'parts' })
  const hitsAir = P.weapons.some(w => (w.can_target || []).some(t => t === 'low-air' || t === 'high-air'))
  if (!hitsAir && D.derived_links?.no_air_weapon) by.push({ ref: D.derived_links.no_air_weapon, why: X.derived_reasons?.[parseRef(D.derived_links.no_air_weapon).kind], src: 'parts' })
  const dropped = []
  const keptBy = []
  for (const e of by) {
    const { kind, id } = parseRef(e.ref)
    if (kind === 'damage' && D.derived_links?.drop_immune && (T['damage-types'][id]?.immune || []).includes(`nature:${p.nature}`)) { dropped.push({ ...e, reason: `the card's nature '${p.nature}' is immune to ${id}` }); continue }
    if (D.counter_check?.drop_unsatisfiable && !data.isSatisfiable(e.ref)) { dropped.push({ ...e, unsatisfiable: true, reason: 'no card can satisfy it (N3)' }); continue }
    if (!keptBy.some(k => k.ref === e.ref)) keptBy.push(e)
  }
  const counters = []
  const droppedCounters = []
  for (const x of abil) for (const rel of x.block?.counters || []) counters.push({ ref: rel.ref, why: why(rel, 'counters'), src: x.i })
  if (D.derived_links?.counters_from_damage) {
    // The primary weapon, then the secondary; conditional weapons in their order, at the place of the adaptive weapon
    // they belong to. A second form's weapon adds no link (section 18).
    const of = slot => weapons.filter(x => x.slot === slot).map(x => x.w)
    const inOrder = ['primary', 'secondary'].flatMap(slot => of(slot).flatMap(w => (w.family === 'adaptive' ? of('conditional') : [w])))
    for (const w of inOrder) {
      for (const l of T['damage-types'][w.damage]?.strong_vs || []) {
        const { kind, id } = parseRef(l)
        if (kind === 'target' && !w.can_target.includes(id)) continue // the weapon cannot hit it
        counters.push({ ref: l, why: X.derived_reasons?.[kind], src: 'parts' })
      }
    }
  }
  // N5: a link that stands under countered by on the card is not under counters too, nor one whose range shares a rank.
  const never = D.matchup_lists?.never_both
  const taken = never ? keptBy.slice(0, D.matchup_lists.max) : []
  const keptCounters = []
  for (const e of counters) {
    if (taken.some(k => sameThing(data, k.ref, e.ref))) { if (!droppedCounters.some(k => k.ref === e.ref)) droppedCounters.push(e) }
    else if (!keptCounters.some(k => k.ref === e.ref)) keptCounters.push(e)
  }
  return { countered_by: keptBy, counters: keptCounters, dropped, droppedCounters }
}
// Checks one derived list against what the card holds (N4, M4), and each reason (S11): the same links in the same order,
// the first `max` of them. Links in `skip` are reported by the caller.
function compareList(card, list, expected, max, add, skip = new Set()) {
  const code = 'N4'
  const have = card.matchups[list]
  const at = `/matchups/${list}`
  const seen = new Set()
  let told = have.some(e => skip.has(e.ref)) || have.length > max // the caller reports these
  const tell = (c, where, message) => { told = true; add(c, where, message) }
  have.forEach((e, i) => {
    if (seen.has(e.ref)) tell(code, `${at}/${i}`, `${e.ref} is listed twice`)
    seen.add(e.ref)
    const x = expected.find(y => y.ref === e.ref)
    if (!x) { if (!skip.has(e.ref)) tell(code, `${at}/${i}`, `${e.ref} comes from no ability on the card and from none of its parts`) }
    else if (x.why !== undefined && e.why !== x.why) add('S11', `${at}/${i}/why`, `the reason for ${e.ref} should be '${x.why}'`)
  })
  const want = expected.slice(0, max)
  for (const x of want) {
    if (have.some(e => e.ref === x.ref)) continue
    if (x.src === 0 && expected.length > max) tell('M4', at, `the signature's ${x.ref} is missing (signature first)`)
    else tell(code, at, `${x.ref} is missing (from ${x.src === 'parts' ? "the card's parts" : `ability ${x.src}`})`)
  }
  // the signature's entries come first (entries reported above as foreign are left out of this)
  const srcs = have.map(e => expected.find(y => y.ref === e.ref)?.src).filter(s => s !== undefined)
  const firstOther = srcs.findIndex(s => s !== 0)
  if (firstOther >= 0 && srcs.slice(firstOther).includes(0)) tell('M4', at, "the signature's entries must come first")
  if (!told && have.some((e, i) => e.ref !== want[i]?.ref)) add(code, at, `the order is ${want.map(x => x.ref).join(', ')} (section 18: the abilities' links, the signature's first, then the parts')`)
}
function checkCounters(ctx, add) {
  const { data, card } = ctx
  const max = data.rules.defaults.matchup_lists?.max
  const exp = expectedCounterLists(ctx)
  for (const list of ['countered_by', 'counters']) {
    if (card.matchups[list].length > max) add('M4', `/matchups/${list}`, `${card.matchups[list].length} entries; at most ${max}`)
  }
  // Links no card can satisfy never stay on a card (N2), wherever they come from; a damage link the card's nature is
  // immune to is dropped too (N4).
  const dropped = new Set()
  card.matchups.countered_by.forEach((e, i) => {
    if (!data.isSatisfiable(e.ref)) { dropped.add(e.ref); add('N2', `/matchups/countered_by/${i}`, `${e.ref} must be dropped: no card can satisfy it (N3)`) }
  })
  for (const d of exp.dropped) {
    if (d.unsatisfiable || dropped.has(d.ref)) continue
    dropped.add(d.ref)
    const i = card.matchups.countered_by.findIndex(e => e.ref === d.ref)
    if (i >= 0) add('N4', `/matchups/countered_by/${i}`, `${d.ref} must be dropped: ${d.reason}`)
  }
  const twice = new Set()
  card.matchups.counters.forEach((e, i) => {
    if (!exp.droppedCounters.some(d => d.ref === e.ref)) return
    twice.add(e.ref)
    add('N5', `/matchups/counters/${i}`, `${e.ref} is under countered by as well (${exp.countered_by.find(k => sameThing(data, k.ref, e.ref)).ref}): a card is never strong against what counters it`)
  })
  compareList(card, 'countered_by', exp.countered_by, max, add, dropped)
  compareList(card, 'counters', exp.counters, max, add, twice)
  if (!card.matchups.countered_by.some(e => data.isSatisfiable(e.ref))) add('N2', '/matchups/countered_by', 'no counter that some card can satisfy (no-counter)')
}

/** M6: the parts that can say something about the card, each with its link, its lines and, when it must stay silent, why.
 *  Read from the card and the word lists' `brings` alone; which of them speak is the dice's choice. */
function speakingParts({ data, card, p }) {
  const rule = data.rules.defaults.matchup_lists.parts
  const always = ['primary', 'secondary'].map(slot => p.armament[slot]).filter(Boolean)
  const found = [] // [word list, link kind, term]
  const add = (list, kind, ...terms) => { for (const t of terms.flat()) if (t) found.push([list, kind, t]) }
  add('speed-bands', 'speed', p.mobility.speed)
  add('sizes', 'size', p.body.size)
  add('armour-classes', 'armour-class', p.armour.class)
  add('armour-models', 'armour-model', p.armour.models)
  add('mobility', 'mobility', p.mobility.base)
  add('mobility-traits', 'mobility-trait', p.mobility.traits)
  add('sensor-traits', 'sensor', p.sensors.traits)
  add('sight-bands', 'sight', p.sensors.sight)
  add('crew-models', 'crew', p.crew.model)
  always.forEach((w, i) => {
    if (w.family === 'adaptive') return // its conditional weapons are on the card only some of the time
    if (w.damage === 'repair') { if (w.family === 'repair-tool') add('weapon-families', 'weapon', w.family); return }
    if (i === 0) add('range-bands', 'range', w.range) // the main weapon
    add('weapon-families', 'weapon', w.family)
    add('weapon-delivery', 'delivery', w.delivery)
    add('weapon-traits', 'weapon-trait', w.traits)
  })
  const out = new Map()
  for (const [list, kind, id] of found) {
    const b = data.terms[list][id]?.brings, link = `${kind}:${id}`
    if (!b || !Object.hasOwn(rule.weights, list) || out.has(link)) continue
    const strength = b.strengths?.[0], weakness = b.weaknesses[0]
    const against = strength ? card.matchups.countered_by.find(c => [link, ...(rule.beats[link] || [])].some(l => sameThing(data, c.ref, l))) : undefined
    out.set(link, { link, strength, weakness, silent: against && `the card is countered by ${against.ref}` })
  }
  return out
}

// M1, M3 to M6: strengths and weaknesses come from the abilities, paired within one ability, and behind them from the
// parts, each part's strength paired with its own weakness.
function checkStrengths(ctx, add) {
  const { data, card, abil } = ctx
  const X = data.texts
  const max = data.rules.defaults.matchup_lists?.max
  const M = card.matchups
  const entries = list => abil.flatMap(x => (x.block?.[list === 'strengths' ? 'adds_strengths' : 'adds_weaknesses'] || []).map((rel, k) => ({
    ref: rel.ref, why: data.textCheck.leaks(shownLine(data, rel.why)).length ? X.neutral?.[list] : shownLine(data, rel.why), src: x.i, k,
  })))
  const ES = entries('strengths'), EW = entries('weaknesses')
  const sources = (list, E) => M[list].map(e => E.filter(x => x.ref === e.ref && x.why === e.why))
  const SS = sources('strengths', ES), SW = sources('weaknesses', EW)
  const parts = speakingParts(ctx)
  // The part an entry comes from, when it comes from no ability; a line of a word list that no part of this card may say
  // is told as M6.
  const partOf = (list, S) => M[list].map((e, i) => {
    if (S[i].length) return undefined
    const x = parts.get(e.ref)
    if (x?.[list === 'strengths' ? 'strength' : 'weakness']?.why === e.why) return x
    return undefined
  })
  const PS = partOf('strengths', SS), PW = partOf('weaknesses', SW)
  const known = (list, e) => Object.values(data.terms).some(ts => Object.values(ts).some(t => (t.brings?.[list] || []).some(r => r.ref === e.ref && r.why === e.why)))
  for (const [list, E, S, L] of [['strengths', ES, SS, PS], ['weaknesses', EW, SW, PW]]) {
    if (M[list].length > max) add('M4', `/matchups/${list}`, `${M[list].length} entries; at most ${max}`)
    let told = false
    S.forEach((src, i) => {
      if (src.length || L[i]) return
      told = true
      const e = M[list][i]
      if (known(list, e)) add('M6', `/matchups/${list}/${i}`, `${e.ref} ('${e.why}') is the line of a part that this card does not have, or that says nothing here`)
      else add('M1', `/matchups/${list}/${i}`, `${e.ref} ('${e.why}') comes from no ability on the card and from none of its parts`)
    })
    // The same link from two abilities with two reasons is two entries; the same entry twice is one too many.
    const whole = M[list].map(e => `${e.ref}|${e.why}`)
    whole.forEach((k, i) => { if (whole.indexOf(k) !== i) { told = true; add('M1', `/matchups/${list}/${i}`, `${M[list][i].ref} ('${M[list][i].why}') is listed twice`) } })
    const found = new Set(S.flat())
    const own = whole.filter((k, i) => !L[i]) // the abilities' entries
    if (E.length <= max) {
      for (const x of E) if (!found.has(x)) { told = true; add('M1', `/matchups/${list}`, `${x.ref} of ability ${x.src} ('${x.why}') is missing`) }
    } else if (own.length !== max) { told = true; add('M1', `/matchups/${list}`, `${own.length} entries from abilities; with ${E.length} the list keeps ${max}`) }
    const firstOther = S.findIndex(src => src.length && !src.some(x => x.src === 0))
    if (firstOther >= 0 && S.slice(firstOther).some(src => src.some(x => x.src === 0) && !src.some(x => x.src !== 0))) { told = true; add('M4', `/matchups/${list}`, "the signature's entries must come first") }
    const firstPart = L.findIndex(Boolean)
    if (firstPart >= 0 && S.slice(firstPart).some(src => src.length)) { told = true; add('M5', `/matchups/${list}/${firstPart}`, "the abilities' entries come before those of the parts") }
    const want = E.slice(0, max)
    if (!told && own.some((k, i) => k !== `${want[i]?.ref}|${want[i]?.why}`)) add('M4', `/matchups/${list}`, `the order is ${want.map(x => x.ref).join(', ')} (the abilities in their order, the signature first)`)
  }
  // M3: within one ability, strength k pairs with weakness k, a further strength with the last weakness.
  M.strengths.forEach((s, i) => {
    const w = M.weaknesses[s.paired_with]
    if (!w || PS[i]) return // a missing weakness is the validator's error; a part's pair is M5's
    const ok = SS[i].some(x => {
      const ws = EW.filter(y => y.src === x.src)
      if (!ws.length) return false
      const partner = ws[Math.min(x.k, ws.length - 1)]
      return SW[s.paired_with].includes(partner)
    })
    if (!ok && SS[i].length) add('M3', `/matchups/strengths/${i}/paired_with`, `${s.ref} is paired with ${w.ref}, which is not its partner in the same ability`)
    else if (!SS[i].length && !known('strengths', s)) add('M3', `/matchups/strengths/${i}/paired_with`, `${s.ref} comes from no ability and no part, so its pair is not from one of them`)
  })
  checkPartLines(ctx, { parts, PS, PW, SS, SW }, add)
}

// M5: a part's two lines come together and pair with each other, no part speaks in a list that holds `fill` entries, and
// no list is left short while a part could still speak. M6: a part that must stay silent does.
function checkPartLines({ data, card }, { parts, PS, PW, SS, SW }, add) {
  const { fill } = data.rules.defaults.matchup_lists.parts
  const M = card.matchups
  const byAbility = new Set([...M.strengths.filter((e, i) => SS[i].length), ...M.weaknesses.filter((e, i) => SW[i].length)].map(e => e.ref))
  for (const [list, L] of [['strengths', PS], ['weaknesses', PW]]) {
    if (L.some(Boolean) && M[list].length > fill) add('M5', `/matchups/${list}`, `${M[list].length} entries with lines of parts; the parts fill a list up to ${fill}`)
    L.forEach((x, i) => {
      if (!x) return
      if (x.silent) add('M6', `/matchups/${list}/${i}`, `${x.link} says nothing on this card: ${x.silent}`)
      if (byAbility.has(x.link)) add('M6', `/matchups/${list}/${i}`, `${x.link} says nothing on this card: an ability's line has the same link`)
    })
  }
  let before = -1
  PS.forEach((x, i) => {
    if (!x) return
    const at = M.strengths[i].paired_with
    if (PW[at] !== x) add('M5', `/matchups/strengths/${i}/paired_with`, `${x.link} pairs with its own weakness ('${x.weakness.why}')`)
    else if (at < before) add('M5', `/matchups/strengths/${i}`, 'the strengths of the parts stand in the order of their weaknesses')
    before = at
  })
  PW.forEach((x, i) => { if (x?.strength && !PS.includes(x)) add('M5', `/matchups/weaknesses/${i}`, `${x.link} has a strength too ('${x.strength.why}'), and the two come in together`) })
  if (M.weaknesses.length >= fill) return
  const more = [...parts.values()].find(x => !x.silent && !byAbility.has(x.link) && !PW.includes(x) && (!x.strength || M.strengths.length < fill))
  if (more) add('M5', '/matchups/weaknesses', `${M.weaknesses.length} entries, and ${more.link} could still speak (the parts fill a list up to ${fill})`)
}

// C3 and section 7's on-death row.
function checkDeath({ data, p }, add) {
  const od = data.rules.defaults.on_death || {}
  const outs = p.on_death
  const who = outs.filter(o => (od.who_gets_out || []).includes(o)), left = outs.filter(o => (od.what_is_left || []).includes(o))
  if (who.length !== 1) add('C3', '/parts/on_death', `${who.length} 'who gets out' outcomes (${(od.who_gets_out || []).join(', ')}); a card has exactly one`)
  if (left.length > 1) add('C3', '/parts/on_death', `${left.length} 'what is left' outcomes; at most one`)
  outs.forEach((o, i) => {
    if (!who.includes(o) && !left.includes(o)) add('C3', `/parts/on_death/${i}`, `'${o}' is in neither group of outcomes`)
    if (outs.indexOf(o) !== i) add('C3', `/parts/on_death/${i}`, `'${o}' is listed twice`)
    if ((od.crewed_machine_only || []).includes(o) && p.nature !== 'crewed-machine') add('S7', `/parts/on_death/${i}`, `'${o}' only for a crewed machine (this card is ${p.nature})`)
  })
  for (const pair of od.never_together || []) if (pair.every(o => outs.includes(o))) add('C3', '/parts/on_death', `${pair.join(' and ')} never go together`)
}

function natureRule(data, cls, P) {
  const forClass = id => { const c = data.terms.nature?.[id]?.classes; return !c || c.includes(cls) }
  return (data.rules.defaults.nature || []).find(n => forClass(n.nature) && (!n.when || matches(data, n.when, P)))
}
// Section 7: crew, solo fallback, body count, passengers, nature, availability, unarmed, resource.
function checkCrew({ data, card, p, abil, P }, add) {
  const D = data.rules.defaults, C = data.rules.counts
  const crew = data.terms['crew-models'][p.crew.model] || {}
  const multi = (crew.max_players || 1) > 1
  if (!multi && p.crew.solo_fallback !== null) add('S7', '/parts/crew/solo_fallback', `crew model '${p.crew.model}' has one player: no solo fallback`)
  if (multi && !p.crew.solo_fallback) add('C2', '/parts/crew/solo_fallback', 'a multi-seat crew needs a solo fallback')
  const counts = positive(p.crew.model === 'squad' ? C.body_count?.squad : C.body_count?.other)
  if (counts.length && !counts.includes(p.body.count)) add('S7', '/parts/body/count', `body count ${p.body.count}; a ${p.crew.model === 'squad' ? 'squad' : 'card that is not a squad'} has ${counts.join(', ')}`)
  // Passengers only from a pattern, within the size's cap, of the kind the patterns give.
  const links = abil.flatMap(x => [...(x.block?.implies || []), ...(x.block?.requires || []).flat()])
  const pass = p.crew.passengers
  if (pass) {
    if (D.passengers?.only_from_patterns && !links.some(l => l.startsWith('passengers:'))) add('S7', '/parts/crew/passengers', 'passenger seats only when an ability implies or requires them')
    const cap = D.passengers?.caps?.[p.body.size]
    if (cap !== undefined && pass.seats > cap) add('S7', '/parts/crew/passengers/seats', `${pass.seats} passenger seats; a ${p.body.size} card holds at most ${cap}`)
    const kind = (D.passengers?.kinds || []).find(k => !k.pattern || abil.some(x => x.a.pattern === k.pattern && (!k.variants || k.variants.includes(x.a.variant))))?.kind
    if (kind && pass.kind !== kind) add('S7', '/parts/crew/passengers/kind', `the passengers' kind is '${kind}', not '${pass.kind}'`)
  }
  // Nature: the first rule of defaults.nature that holds; a rule whose nature the word list does not allow for the
  // card's class is passed over (a drone with a creature body stays an uncrewed machine).
  const rule = natureRule(data, p.class, P)
  if (rule && p.nature !== rule.nature) add('S7', '/parts/nature', `nature is '${rule.nature}'${rule.when ? ` (${rule.when})` : ''}, not '${p.nature}'`)
  // Availability gates.
  const av = C.availability?.[p.availability]
  if (av) {
    // The spice gate gives way to what a locked ability needs (G5); the tier gate does not.
    const needed = (card.locks || []).some(l => l === 'signature' || l === 'abilities') && links.includes(`availability:${p.availability}`)
    if (av.min_spice && card.spice < av.min_spice && !needed) add('S7', '/parts/availability', `'${p.availability}' only from spice ${av.min_spice}`)
    if (av.min_tier && tierRank(data, p.tier) < tierRank(data, av.min_tier)) add('S7', '/parts/availability', `'${p.availability}' only from ${av.min_tier}`)
    if (!(av.weight > 0)) add('S7', '/parts/availability', `'${p.availability}' is never rolled`)
  }
  // Unarmed only for the listed primary roles with a signature of a listed category.
  if (p.armament.primary === null) {
    const u = D.unarmed || {}
    const cat = data.patterns[p.signature.pattern]?.category
    if (!(u.primary_roles || []).includes(p.roles.primary) || !(u.signature_categories || []).includes(cat)) {
      add('S7', '/parts/armament/primary', `unarmed only with a primary role of ${(u.primary_roles || []).join(', ')} and a signature of category ${(u.signature_categories || []).join(', ')} (here ${p.roles.primary}, ${cat})`)
    }
  }
  if (p.resource != null && !links.includes(`resource:${p.resource}`)) add('S7', '/parts/resource', `resource '${p.resource}' only when an ability implies or requires it`)
}

// G10, G11, G12, A10: mobility handling and the weapons.
function checkWeapons({ data, p, abil, weapons }, add) {
  const T = data.terms, D = data.rules.defaults
  const mob = T.mobility[p.mobility.base]
  if (mob?.default_handling && p.mobility.handling !== mob.default_handling) add('G10', '/parts/mobility/handling', `handling is the ${p.mobility.base} default '${mob.default_handling}', not '${p.mobility.handling}'`)
  const links = abil.flatMap(x => [...(x.block?.implies || []), ...(x.block?.requires || []).flat()])
  const implied = kind => abil.flatMap(x => x.block?.implies || []).filter(l => l.startsWith(`${kind}:`)).map(l => parseRef(l).id)
  const body = T.bodies[p.body.plan]
  const live = new Set(Object.values(T['target-types']).filter(t => !t.source_only).map(t => t.id))
  for (const { w, at, slot } of weapons) {
    const fam = T['weapon-families'][w.family]
    if (!fam) continue
    const plain = fam.default_range || fam.default_damage || fam.default_delivery || fam.allowed?.['damage-types'] || fam.allowed?.['weapon-delivery']
    if (plain) {
      // G11: the family's default range, or a range a pattern on the card implies or requires.
      const rangeOk = w.range === fam.default_range || implied('range').includes(w.range) ||
        links.filter(l => l.startsWith('range:')).some(l => { const r = parseRef(l); return w.range && cmpRank(data, 'range-bands', w.range, r.cmp, r.id) })
      if (!rangeOk) add('G11', `${at}/range`, `range '${w.range}': a ${w.family} weapon has range '${fam.default_range}' unless a pattern implies or requires another`)
      // G12: damage and delivery are the family's default or allowed ones.
      const dmg = [fam.default_damage, ...(fam.allowed?.['damage-types'] || []), ...implied('damage')].filter(Boolean)
      if (!dmg.includes(w.damage)) add('G12', `${at}/damage`, `damage '${w.damage}': a ${w.family} weapon deals ${[...new Set(dmg)].join(', ')}`)
      const del = [fam.default_delivery, ...(fam.allowed?.['weapon-delivery'] || []), ...implied('delivery')].filter(Boolean)
      if (!del.includes(w.delivery)) add('G12', `${at}/delivery`, `delivery '${w.delivery}': a ${w.family} weapon has ${[...new Set(del)].join(', ')}`)
    }
    // G12: the mount must be one the body allows (a second form records no body).
    if (slot !== 'mode' && body?.allowed?.['aim-models'] && !body.allowed['aim-models'].includes(w.mount)) add('G12', `${at}/mount`, `mount '${w.mount}': a ${p.body.plan} body allows ${body.allowed['aim-models'].join(', ')}`)
    // G12: targets are every type the family and delivery allow.
    const del = w.delivery ? T['weapon-delivery'][w.delivery] : null
    const famT = fam.allowed?.['target-types'] || [...live]
    let want = famT.filter(t => live.has(t) && (!del?.allowed?.['target-types'] || del.allowed['target-types'].includes(t)))
    const aa = T['weapon-traits']['anti-air']
    if ((w.traits || []).includes('anti-air') && famT.includes('low-air') && !(aa?.excluded?.['weapon-delivery'] || []).includes(w.delivery) &&
      (!del?.allowed?.['target-types'] || del.allowed['target-types'].includes('high-air')) && !want.includes('high-air')) want = [...want, 'high-air']
    if (!eqSet(w.can_target, want)) add('G12', `${at}/can_target`, `can_target [${w.can_target.join(', ')}] should be every type the family and delivery allow: [${want.join(', ')}]`)
  }
  // A10: an adaptive weapon and its conditional weapons.
  const A = p.armament
  const adaptive = [['primary', A.primary], ['secondary', A.secondary]].filter(([, w]) => w?.family === 'adaptive')
  const conds = A.conditional || []
  const ad = D.adaptive || {}
  if (!adaptive.length) {
    if (conds.length) add('A10', '/parts/armament/conditional', 'conditional weapons only with an adaptive weapon')
  } else {
    const counts = positive(data.rules.counts?.conditional_weapons)
    if (!counts.includes(conds.length)) add('A10', '/parts/armament/conditional', `${conds.length} conditional weapons; an adaptive weapon gets ${counts.join(', ')}`)
    const src = abil.find(x => (x.block?.implies || []).includes('weapon:adaptive'))
    if (!src) add('A10', `/parts/armament/${adaptive[0][0]}`, 'an adaptive weapon only with an ability that implies it')
    else {
      const famReq = (src.block.requires || []).flat().some(l => parseRef(l).kind === 'weapon')
      const slot = famReq ? ad.slot_when_family_required : ad.slot
      if (!adaptive.some(([s]) => s === slot)) add('A10', `/parts/armament/${slot}`, `the adaptive weapon that '${src.a.pattern}' implies is the ${slot} weapon`)
      const kind = ad.when_links?.[src.a.pattern]
      conds.forEach((c, i) => {
        const r = parseRef(c.when)
        if (kind && r.kind !== kind) add('A10', `/parts/armament/conditional/${i}/when`, `'${src.a.pattern}' makes conditional weapons on ${kind}: links, not ${c.when}`)
        const vid = data.refKinds[r.kind]?.vocab
        if (vid && (!T[vid]?.[r.id] || T[vid][r.id].source_only)) add('A10', `/parts/armament/conditional/${i}/when`, `${c.when} names no term a card can use`)
      })
    }
  }
}

// G13, G14: the roles fit the card.
function checkRoles({ data, p, abil, P }, add) {
  const fits = role => {
    const f = data.rules.role_fit?.[role]
    if (!f) return true
    if (f.patterns && !abil.some(x => f.patterns.includes(x.a.pattern))) return false
    // G13 asks for a main weapon of medium range or less: a range link is read on the primary weapon.
    const holds = l => (parseRef(l).kind === 'range' ? matches(data, l, { ...P, weapons: p.armament.primary ? [p.armament.primary] : [] }) : matches(data, l, P))
    if (f.any && !f.any.some(holds)) return false
    if (f.all && !f.all.every(holds)) return false
    return true
  }
  const roles = [['/parts/roles/primary', p.roles.primary], ...p.roles.secondary.map((r, i) => [`/parts/roles/secondary/${i}`, r])]
  for (const [at, r] of roles) if (!fits(r)) add('G13', at, `role '${r}' does not fit: it needs ${JSON.stringify(data.rules.role_fit[r])}`)
  p.roles.secondary.forEach((r, i) => {
    if (r === p.roles.primary) add('G14', `/parts/roles/secondary/${i}`, `'${r}' is already the primary role`)
    if (p.roles.secondary.indexOf(r) !== i) add('G14', `/parts/roles/secondary/${i}`, `'${r}' is listed twice`)
  })
}

// A9: a second form only from transform.
function checkModes({ data, p, abil, tier, P }, add) {
  const T = data.terms
  const via = data.rules.defaults.second_form?.via || []
  const modes = p.modes || []
  const giver = abil.find(x => via.includes(x.a.pattern))
  if (giver && modes.length !== 1) add('A9', '/parts/modes', `'${giver.a.pattern}' gives the card one second form; it has ${modes.length}`)
  modes.forEach((m, i) => {
    const at = `/parts/modes/${i}`
    if (!via.includes(m.via)) { add('A9', `${at}/via`, `only ${via.join(', ')} gives a second form, not '${m.via}'`); return }
    const x = abil.find(y => y.a.pattern === m.via)
    if (!x) { add('A9', `${at}/via`, `'${m.via}' is not an ability on the card`); return }
    if (m.class === p.class || !(x.block?.classes || []).includes(m.class) || T.classes[m.class]?.source_only) add('A9', `${at}/class`, `the second form's class is another class '${m.via}' allows, not '${m.class}'`)
    const mob = T.mobility[m.mobility.base]
    // A version that promises a form on the ground and one in the air has exactly one of them that flies.
    const hits = data.rules.defaults.derived_links?.flier_hits || {}
    const air = id => Object.hasOwn(hits, T.mobility[id]?.target_type || '')
    if ((data.rules.defaults.second_form?.one_flies || []).some(v => v.pattern === m.via && v.variant === x.a.variant) && air(m.mobility.base) === air(p.mobility.base)) {
      add('A9', `${at}/mobility/base`, `'${x.a.variant}' has one form that flies and one that does not; '${p.mobility.base}' and '${m.mobility.base}' both ${air(p.mobility.base) ? 'fly' : 'stay on the ground'}`)
    }
    if (!mob || mob.source_only || !(mob.classes || []).includes(m.class) || (mob.min_tier && tier < tierRank(data, mob.min_tier))) add('A9', `${at}/mobility/base`, `mobility '${m.mobility.base}' is not one a ${m.class} can roll at ${p.tier}`)
    else {
      if (mob.default_handling && m.mobility.handling !== mob.default_handling) add('G10', `${at}/mobility/handling`, `handling is the ${m.mobility.base} default '${mob.default_handling}', not '${m.mobility.handling}'`)
      if (mob.allowed?.['speed-bands'] && !mob.allowed['speed-bands'].includes(m.mobility.speed)) add('A9', `${at}/mobility/speed`, `speed '${m.mobility.speed}' is not one ${m.mobility.base} allows`)
    }
    const counts = positive(data.rules.counts?.second_form_weapons)
    if (counts.length && !counts.includes((m.armament || []).length)) add('A9', `${at}/armament`, `${(m.armament || []).length} weapons; a second form has ${counts.join(' or ')}`)
    ;(m.armament || []).forEach((w, j) => {
      const fam = T['weapon-families'][w.family]
      if (!fam || fam.source_only || (fam.classes && !fam.classes.includes(m.class))) add('A9', `${at}/armament/${j}/family`, `a ${m.class} can't use a ${w.family} weapon`)
      // Rolled by step 13, so by the rules of any weapon (G1), read in the second form. The validator does not read it.
      const form = { ...P, class: m.class, mobility: m.mobility.base, handling: m.mobility.handling, speed: m.mobility.speed, weapons: [w] }
      const alone = { class: null, tier: p.tier, mobility: m.mobility.base, speed: m.mobility.speed, weapons: [w] }
      for (const what of new Set(clashes(data, alone))) add('G1', `${at}/armament/${j}`, `the second form's weapon: ${what}`)
      for (const [vid, id] of [['weapon-delivery', w.delivery], ...(w.traits || []).map(t => ['weapon-traits', t])]) {
        for (const g of data.terms[vid]?.[id]?.requires || []) if (!g.some(l => matches(data, l, form))) add('G1', `${at}/armament/${j}`, `the second form's weapon: '${id}' requires one of ${g.join(', ')}`)
      }
    })
  })
}

// G5/T6, S4/G6, S6: the spice gate and avoided parts.
function rarityStep(data, r, steps) {
  const byRank = Object.values(data.terms.rarity).sort((a, b) => a.rank - b.rank)
  const i = byRank.findIndex(x => x.id === r)
  return byRank[Math.max(0, i - steps)]?.id ?? r
}
function effectiveRarity(data, card, vid, id, cls) {
  const t = data.terms[vid]?.[id]
  if (!t) return null
  const cr = t.class_rarity?.[cls]
  if (cr) return cr // S3; the favoured step never applies to a class rarity (S2)
  const r = t.rarity || data.rules.defaults.default_rarity // G9
  const fav = data.terms['faction-flavours'][card.parts.flavour]?.favoured?.[vid] || []
  return fav.includes(id) ? rarityStep(data, r, data.rules.defaults.favoured_step ?? 1) : r // S2
}
function patternRarity(data, card, block) {
  const cr = block.class_rarity?.[card.parts.class]
  if (cr) return cr
  const lean = (block.flavour_lean || []).includes(card.parts.flavour) && data.rules.defaults.flavour_lean === 'favoured' // S5, question FL answered A
  return lean ? rarityStep(data, block.rarity, data.rules.defaults.favoured_step ?? 1) : block.rarity
}
// Link kinds a card meets only through a part that has a rarity: a weapon (its family carries the rarity), a pattern,
// or one of the listed parts. Other kinds (speed, size, armour class, sight, passengers ...) have no rarity (G9).
const RARITY_KINDS = new Set(['class', 'mobility', 'mobility-trait', 'body', 'armour-model', 'sensor', 'crew', 'weapon', 'mount', 'damage', 'delivery', 'range', 'weapon-trait', 'hits', 'pattern', 'category'])
const WEAPON_KINDS = new Set(['weapon', 'damage', 'delivery', 'range', 'weapon-trait', 'hits'])
// The card's parts that have a rarity, with their path, their lock, and which typed links each one meets.
function rarityParts(ctx) {
  const { data, card, p, abil, P } = ctx
  const out = []
  const push = (at, vid, id, lock, cls, meets, weapon) => {
    if (id == null) return
    out.push({ at, vid, id, lock, rarity: effectiveRarity(data, card, vid, id, cls), meets, weapon })
  }
  const kindIs = (kind, id) => l => { const r = parseRef(l); return r.kind === kind && r.id === id && !r.cmp }
  push('/parts/class', 'classes', p.class, 'class', p.class, kindIs('class', p.class))
  push('/parts/mobility/base', 'mobility', p.mobility.base, 'mobility', p.class, kindIs('mobility', p.mobility.base))
  ;(p.mobility.traits || []).forEach((t, i) => push(`/parts/mobility/traits/${i}`, 'mobility-traits', t, 'mobility', p.class, kindIs('mobility-trait', t)))
  push('/parts/body/plan', 'bodies', p.body.plan, 'body', p.class, kindIs('body', p.body.plan))
  ;(p.armour.models || []).forEach((m, i) => push(`/parts/armour/models/${i}`, 'armour-models', m, 'armour', p.class, kindIs('armour-model', m)))
  ;(p.sensors.traits || []).forEach((s, i) => push(`/parts/sensors/traits/${i}`, 'sensor-traits', s, 'sensors', p.class, kindIs('sensor', s)))
  push('/parts/crew/model', 'crew-models', p.crew.model, 'crew', p.class, kindIs('crew', p.crew.model))
  push('/parts/crew/solo_fallback', 'solo-fallback', p.crew.solo_fallback, 'crew', p.class, () => false)
  for (const { w, at, slot, mode } of weaponsOf(card)) {
    const lock = slot === 'mode' ? 'modes' : slot
    const cls = mode ? mode.class : p.class
    // A weapon meets weapon:, damage:, delivery:, range:, weapon-trait: and hits: links through its family.
    const one = { ...P, weapons: [w] }
    push(`${at}/family`, 'weapon-families', w.family, lock, cls, l => !mode && WEAPON_KINDS.has(parseRef(l).kind) && matches(data, l, one))
    push(`${at}/mount`, 'aim-models', w.mount, lock, cls, l => !mode && matches(data, l, one) && parseRef(l).kind === 'mount', w)
  }
  p.on_death.forEach((o, i) => push(`/parts/on_death/${i}`, 'on-death', o, 'on_death', p.class, () => false))
  ;(p.modes || []).forEach((m, i) => {
    push(`/parts/modes/${i}/class`, 'classes', m.class, 'modes', m.class, () => false)
    push(`/parts/modes/${i}/mobility/base`, 'mobility', m.mobility.base, 'modes', m.class, () => false)
  })
  for (const x of abil) {
    if (!x.block) continue
    const brings = [...(x.block.implies || []), ...(x.block.requires || []).flat()].some(l => parseRef(l).kind === 'passengers')
    const meets = l => { const r = parseRef(l); return (r.kind === 'pattern' && r.id === x.a.pattern) || (r.kind === 'category' && r.id === x.pattern.category) || (r.kind === 'passengers' && brings) }
    out.push({ at: x.at, vid: 'patterns', id: x.a.pattern, lock: x.i === 0 ? 'signature' : 'abilities', rarity: patternRarity(data, card, x.block), meets, ability: x })
  }
  return out
}
// The step that rolls each part (section 2), by lock name: what a part had to fit when it was rolled is what the earlier
// steps set, plus the locked parts, which every step keeps to.
const STEP = { class: 1, tier: 2, flavour: 2, roles: 3, role: 3, signature: 4, mobility: 5, body: 6, size: 7, speed: 8, armour: 10, sensors: 11, crew: 12, primary: 13, secondary: 13, conditional: 13, abilities: 14, modes: 14, on_death: 15, resource: 15 }
/** G1 between parts: what does not go together in the profile `P` (a value left out is not rolled yet). The unit's lists
 *  are read against each other and against every weapon, a weapon's own lists within that weapon, as in the validator. */
function clashes(data, P) {
  const out = []
  const values = x => (Array.isArray(x) ? x : [x]).filter(v => v != null)
  const U = {
    classes: P.class, tiers: P.tier, nature: P.nature, roles: P.roles, mobility: P.mobility, 'mobility-traits': P.traits, 'speed-bands': P.speed,
    bodies: P.body, sizes: P.size, 'armour-classes': P.armour, 'armour-models': P.armourModels, 'sensor-traits': P.sensors, 'crew-models': P.crew, 'on-death': P.onDeath,
  }
  const listsOf = w => ({ 'weapon-families': w.family, 'aim-models': w.mount, 'damage-types': w.damage, 'weapon-delivery': w.delivery, 'range-bands': w.range, 'weapon-traits': w.traits, 'target-types': w.can_target })
  const W = P.weapons.map(listsOf)
  const read = (vid, id, has, traits = []) => {
    const t = data.terms[vid]?.[id]
    if (!t) return
    if (P.class && t.classes && !t.classes.includes(P.class)) out.push(`'${id}' is not for class '${P.class}'`)
    if (P.tier && t.min_tier && tierRank(data, P.tier) < tierRank(data, t.min_tier)) out.push(`'${id}' needs tier ${t.min_tier} or higher`)
    for (const [k, list] of Object.entries(t.allowed || {})) for (const v of has(k)) {
      const lifted = vid === 'weapon-families' && k === 'target-types' && v === 'high-air' && traits.includes('anti-air') // G12
      if (!list.includes(v) && !lifted && !(k === 'weapon-families' && v === 'adaptive')) out.push(`'${id}' does not go with '${v}'`)
    }
    for (const [k, list] of Object.entries(t.excluded || {})) for (const v of has(k)) if (list.includes(v)) out.push(`'${id}' excludes '${v}'`)
  }
  for (const vid of Object.keys(U)) for (const id of values(U[vid])) read(vid, id, k => (k in U ? values(U[k]) : W.flatMap(L => values(L[k]))))
  for (const L of W) for (const vid of Object.keys(L)) for (const id of values(L[vid])) read(vid, id, k => (k in L ? values(L[k]) : values(U[k])), values(L['weapon-traits']))
  return out
}
/**
 * G5 for a card with locks: a part above the gate (or avoided: G6) that no typed link asks for. It was needed when nothing
 * else at the gate fits in its place, next to the locked parts, the parts of the earlier steps, and the parts a need asks
 * for: then a locked part made it so. Returns the terms that fit in its place (none: it was needed), or null for a list
 * whose terms are extras, which a card can do without (traits, a model beside the first, an outcome, a solo fallback).
 */
const FIELD_OF = { mobility: 'mobility', bodies: 'body', sizes: 'size', 'speed-bands': 'speed', 'armour-classes': 'armour', 'crew-models': 'crew' }
const FIELD_OF_LINK = { mobility: 'mobility', body: 'body', size: 'size', speed: 'speed', 'armour-class': 'armour', crew: 'crew', passengers: 'size' } // seats need a size whose cap holds them
function fitInPlace(ctx, x, locks, groups, usable) {
  const { data, card, p, abil, P } = ctx
  if (x.lock === 'modes' || !(FIELD_OF[x.vid] || ['classes', 'weapon-families', 'aim-models'].includes(x.vid))) return null
  const step = STEP[x.lock]
  const chosen = lock => locks.has(lock) || card.inputs[lock] != null
  const set = lock => chosen(lock) || STEP[lock] < step
  const before = abil.filter(y => y.block && (locks.has(y.i === 0 ? 'signature' : 'abilities') || (y.i === 0 && STEP.signature < step)))
  const blocks = before.map(y => y.block)
  const needs = [...groups.map(g => g.links), ...blocks.flatMap(b => [...(b.requires || []), ...(b.implies || []).map(l => [l])]), ...(locks.has('crew') && p.crew.passengers ? [['passengers:>=1']] : [])]
  const needed = new Set(needs.flatMap(g => g.filter(l => matches(data, l, P)).map(l => FIELD_OF_LINK[parseRef(l).kind])))
  // the card as it stood at this step; what is left out was open
  const at = (lock, field, none = null) => (set(lock) || needed.has(field) ? P[field] : none)
  const then = {
    class: set('class') ? p.class : null, tier: set('tier') ? p.tier : null, nature: null, onDeath: locks.has('on_death') ? p.on_death : [],
    roles: locks.has('roles') ? P.roles : card.inputs.role || STEP.roles < step ? [p.roles.primary] : [],
    mobility: at('mobility', 'mobility'), traits: set('mobility') ? P.traits : [], speed: at('speed', 'speed'), body: at('body', 'body'), size: at('size', 'size'),
    armour: at('armour', 'armour'), armourModels: set('armour') ? P.armourModels : [], sensors: set('sensors') ? P.sensors : [], crew: at('crew', 'crew'),
    weapons: [['primary', p.armament.primary], ['secondary', p.armament.secondary]].filter(([slot, w]) => w && locks.has(slot)).map(([, w]) => w),
  }
  const field = FIELD_OF[x.vid]
  const patternsAllow = Q => blocks.every(b => (!Q.class || (b.classes || []).includes(Q.class)) && !(b.excludes || []).some(l => matches(data, l, { ...P, ...Q })))
  const kindsAllow = Q => !before.some(y => neverWith(data, y.a.kind).some(l => matches(data, l, { ...P, ...Q, handling: data.terms.mobility[Q.mobility]?.default_handling }))) // A12, G10
  const fits = Q => !clashes(data, Q).length && patternsAllow(Q) && kindsAllow(Q)
  // Some way of moving, body, size and armour class for what is still open: they hang together through the size.
  const open = ['mobility', 'body', 'size', 'armour']
  const LIST_OF = Object.fromEntries(Object.entries(FIELD_OF).map(([vid, f]) => [f, vid]))
  const completes = Q => fits(Q) && (open.every(f => Q[f] != null) || Object.values(data.terms[LIST_OF[open.find(f => Q[f] == null)]]).some(t => !t.source_only && completes({ ...Q, [open.find(f => Q[f] == null)]: t.id })))
  // What met a need must still meet it.
  const keeps = after => needs.every(g => !g.some(l => matches(data, l, P)) || g.some(l => matches(data, l, after)))
  const candidates = Object.values(data.terms[x.vid]).filter(t => t.id !== x.id && !t.source_only && usable(x.vid, t.id)).map(t => t.id)
  if (field) return candidates.filter(id => keeps({ ...P, [field]: id }) && completes({ ...then, [field]: id }))
  if (x.vid === 'weapon-families') return candidates.filter(id => fits({ ...then, weapons: [...then.weapons, { family: id }] }))
  if (x.vid === 'aim-models') return candidates.filter(id => !(id === 'body-aim' && x.weapon.seat !== 'driver') && fits({ ...then, weapons: [{ ...x.weapon, mount: id }] }))
  // The class is rolled first, and its nature follows it.
  return candidates.filter(id => {
    if (locks.has('modes') && (p.modes || []).some(m => m.class === id)) return false
    const after = { ...P, class: id }
    after.nature = natureRule(data, id, after)?.nature
    return keeps(after) && completes({ ...then, class: id })
  })
}
// Does one ability (a pattern with a variant) bring a part by implying it, or, for seats and a resource, by requiring it?
function brings(data, a, l) {
  const b = blockOf(data, a.pattern, a.variant), want = parseRef(l)
  return [...(b?.implies || []), ...(['passengers', 'resource', 'range'].includes(want.kind) ? (b?.requires || []).flat() : [])].some(k => {
    const have = parseRef(k)
    return have.kind === want.kind && (want.kind === 'passengers' || (want.kind === 'range' && have.cmp ? cmpRank(data, 'range-bands', want.id, have.cmp, have.id) : have.id === want.id))
  })
}
/** What the locks need that only a pattern brings (section 18, "A lock that needs a pattern gets one"): each a test of an
 *  ability. Passenger seats are a typed link like a role's, and stand with the links. */
function lockNeeds({ data, p }, locks) {
  const out = [], T = data.terms
  const need = l => out.push(a => brings(data, a, l))
  const A = p.armament
  const locked = [['primary', A.primary], ['secondary', A.secondary]].filter(([slot, w]) => w && locks.has(slot)).map(([, w]) => w)
  if (locks.has('conditional') && (A.conditional || []).length || locked.some(w => w.family === 'adaptive')) need('weapon:adaptive')
  if (locks.has('resource') && p.resource) need(`resource:${p.resource}`)
  if (locks.has('modes') && (p.modes || []).length) out.push(a => (p.modes || []).some(m => m.via === a.pattern))
  if (locks.has('mobility')) for (const t of p.mobility.traits || []) if (T['mobility-traits']?.[t]?.uses_key) need(`mobility-trait:${t}`)
  for (const w of locked) if (w.range && T['weapon-families'][w.family]?.default_range && w.range !== T['weapon-families'][w.family].default_range) need(`range:${w.range}`)
  return out
}
function checkSpice(ctx, add) {
  const { data, card, p, abil, P } = ctx
  const gate = r => (data.terms.rarity[r]?.min_spice ?? 1) <= card.spice
  const parts = rarityParts(ctx)
  const locks = new Set(card.locks || [])
  const given = remixGiven(ctx)
  // A lock or a source of a remix sets a part before its step comes, so what the steps roll must fit next to it.
  const bound = locks.size > 0 || given.length > 0
  const abilityLock = x => (x.i === 0 ? 'signature' : 'abilities')
  const exempt = x => locks.has(x.lock) || (x.at === '/parts/class' && (card.inputs.class != null || given.some(g => g.kind === 'body')))
  // Needs of the inputs and locks (G5), each met by one of its links, or by an ability its test accepts: the role you
  // chose (its word-list requires and role fit) and the roles you locked, then the implies and requires of every pattern
  // that is locked or serves a needed role, and the roles those patterns imply; the requires of every locked part; and
  // what a locked part needs a pattern for.
  const groups = []
  const push = links => groups.push({ links })
  const neededPatterns = new Set(abil.filter(x => locks.has(abilityLock(x))).map(x => x.a.pattern))
  const bringsSeats = b => [...(b?.implies || []), ...(b?.requires || []).flat()].some(l => parseRef(l).kind === 'passengers')
  const linkAtGate = l => {
    const r = parseRef(l)
    const vid = data.refKinds[r.kind]?.vocab
    return r.cmp || !vid || !data.terms[vid]?.[r.id] || gate(effectiveRarity(data, card, vid, r.id, p.class))
  }
  let seatsKnown
  const seatsAtGate = () => (seatsKnown ??= Object.values(data.patterns).some(pt => !abil.some(x => x.a.pattern === pt.id) && (pt.variants || []).some(y => {
    if ((y.min_spice ?? 1) > card.spice) return false
    const b = blockOf(data, pt.id, y.id)
    return b && (b.classes || []).includes(p.class) && tierRank(data, b.min_tier) <= ctx.tier && bringsSeats(b) && gate(patternRarity(data, card, b)) &&
      !(b.excludes || []).some(l => matches(data, l, P)) && (b.implies || []).every(linkAtGate)
  })))
  // A need for passenger seats needs a pattern that brings them (section 7). The card's own seat-bringer counts as needed,
  // with what it implies, unless another pattern would bring the seats from within the spice gate (G5: above the gate
  // only when nothing at the gate fits). Partial: that other pattern is judged by its class, tier, rarity, variant spice,
  // excludes and implied parts only.
  const needSeats = () => { if (!seatsAtGate()) for (const x of abil) if (bringsSeats(x.block)) neededPatterns.add(x.a.pattern) }
  const roles = new Set(card.inputs.role ? [card.inputs.role] : [])
  if (locks.has('roles')) for (const r of P.roles) roles.add(r)
  const requiresOf = (vid, id) => { for (const g of data.terms[vid]?.[id]?.requires || []) push(g) }
  for (const x of parts) if (locks.has(x.lock) && x.vid !== 'patterns') requiresOf(x.vid, x.id)
  for (const { w, slot } of ctx.weapons) if (locks.has(slot)) for (const [vid, ids] of [['weapon-delivery', [w.delivery]], ['weapon-traits', w.traits]]) for (const id of ids || []) requiresOf(vid, id)
  if (locks.has('crew') && p.crew.passengers) { push([`passengers:>=${p.crew.passengers.seats}`]); needSeats() }
  for (const by of lockNeeds(ctx, locks)) {
    groups.push({ links: [], by })
    for (const x of abil) if (by(x.a)) neededPatterns.add(x.a.pattern)
  }
  // What a source of a remix gives counts as chosen (RM3).
  for (const g of given) {
    for (const links of g.needs) groups.push({ links, given: true })
    if (g.kind === 'ability') for (const x of abil) if (g.needs[0].includes(`pattern:${x.a.pattern}`)) neededPatterns.add(x.a.pattern)
  }
  const doneRoles = new Set(), donePatterns = new Set()
  for (let more = true; more;) {
    more = false
    for (const r of [...roles].filter(q => !doneRoles.has(q))) {
      doneRoles.add(r)
      more = true
      for (const g of data.terms.roles[r]?.requires || []) {
        push(g)
        if (g.some(l => parseRef(l).kind === 'passengers')) needSeats()
      }
      const f = data.rules.role_fit?.[r]
      if (f?.patterns) {
        push(f.patterns.map(id => `pattern:${id}`))
        for (const x of abil) if (f.patterns.includes(x.a.pattern)) neededPatterns.add(x.a.pattern)
      }
      if (f?.any) push(f.any)
      for (const l of f?.all || []) push([l])
    }
    for (const x of abil.filter(y => neededPatterns.has(y.a.pattern) && !donePatterns.has(y.a.pattern))) {
      donePatterns.add(x.a.pattern)
      more = true
      // what the pattern implies, and what its strengths and weaknesses name: set like an implied part (M2)
      for (const l of [...(x.block?.implies || []), ...(x.block?.adds_strengths || []).map(r => r.ref), ...(x.block?.adds_weaknesses || []).map(r => r.ref)]) {
        if (l === `pattern:${x.a.pattern}`) continue // the pattern itself
        push([l])
        const r = parseRef(l)
        if (r.kind === 'pattern') neededPatterns.add(r.id)
        if (r.kind === 'role') roles.add(r.id)
      }
      for (const g of x.block?.requires || []) push(g)
    }
  }
  // A need is met at the gate when a part within the spice (or a part with no rarity) meets it; a part above the gate is
  // justified only by a need it meets that nothing within the spice on the card meets.
  const above = x => !gate(x.rarity)
  // Passenger seats have no rarity of their own, but only a pattern brings them (section 7): the pattern is the part.
  // A source's ability is the signature when it can be one (RM3): one within the spice that is only ever an extra, or
  // is a locked extra, does not take its place.
  const viaPart = l => { const k = parseRef(l).kind; return RARITY_KINDS.has(k) || k === 'passengers' }
  const meets = (x, g) => g.links.some(l => x.meets(l)) || !!(g.by && x.ability && g.by(x.ability.a))
  const withinSpice = x => !above(x) && (!x.ability || (x.ability.block?._variant?.min_spice ?? 1) <= card.spice)
  const meetsAtGate = (g, by) => parts.some(x => withinSpice(x) && meets(x, g) && !(g.given && by?.ability?.i === 0 && x.ability?.i > 0 && (x.ability.block?.slot === 'extra' || locks.has('abilities')))) || g.links.some(l => !viaPart(l) && matches(data, l, P))
  const justified = x => groups.some(g => meets(x, g) && !meetsAtGate(g, x))
  const avoid = data.terms['faction-flavours'][p.flavour] || {}
  const avoiding = card.spice < (avoid.avoided_until_spice ?? 0)
  const usable = (vid, id) => gate(effectiveRarity(data, card, vid, id, vid === 'classes' ? id : p.class)) && !(avoiding && (avoid.avoided?.[vid] || []).includes(id))
  for (const x of parts) {
    if (!above(x) || exempt(x)) continue
    if (x.at !== '/parts/class' && justified(x)) continue
    // With locks: needed when nothing at the gate fits next to them. The class is judged so without locks as well: it is
    // rolled first, among the classes that fit the inputs.
    const others = bound || x.at === '/parts/class' ? fitInPlace(ctx, x, locks, groups, usable) : null
    if (others && !others.length) continue
    add('G5', x.at, `${x.vid === 'patterns' ? 'pattern' : x.vid} '${x.id}' is ${x.rarity} for this card, above spice ${card.spice}, and no input, lock or source of a remix needs it${others ? ` (at the gate, ${others.slice(0, 4).join(', ')} would fit)` : ''}`)
  }
  // S4/G6: avoided parts below avoided_until_spice.
  if (avoiding) {
    for (const x of avoidedParts(ctx)) {
      if (locks.has(x.lock) || groups.some(g => g.links.includes(x.link) && !g.links.some(l => l !== x.link && matches(data, l, P)))) continue
      if (bound && fitInPlace(ctx, x, locks, groups, usable)?.length === 0) continue
      add('S4', x.at, `${x.vid} '${x.id}' is avoided by the ${p.flavour} flavour below spice ${avoid.avoided_until_spice}`)
    }
  }
  // S6: a variant within the spice, unless locked or needed with nothing within the spice that fits. A variant on a key
  // fits only where the signature, the secondary weapon and the other extras that are locked or needed leave a key, a
  // passive or triggered one only where they leave a place for it (K-a).
  const placesLeft = x => {
    const others = (p.abilities || []).filter((_, i) => i + 1 !== x.i && (locks.has('abilities') || neededPatterns.has(p.abilities[i].pattern) || servesRolled(i + 1)))
    // a key-bound movement trait goes with the ability that brings it
    const stay = [...(x.i === 0 ? [] : [abil[0].block]), ...others.map(a => blockOf(data, a.pattern, a.variant))].flatMap(q => q?.implies || [])
    const traits = p.mobility.traits.filter(t => locks.has('mobility') || !data.terms['mobility-traits']?.[t]?.uses_key || stay.includes(`mobility-trait:${t}`))
    const without = { ...card, parts: { ...p, mobility: { ...p.mobility, traits }, signature: x.i === 0 ? { ...p.signature, kind: 'passive' } : p.signature, abilities: others } }
    const n = countKeys(without, data), t = data.terms.tiers[p.tier] || {}
    // the signature itself stands in the copy as a passive one: it takes no place from itself
    const most = Math.max(...positive(data.rules.counts.abilities[p.tier] || []))
    return { more: most > others.length + (x.i === 0 ? 1 : 2), key: n.total < t.max_keys && (n.perSeat.driver || 0) < t.max_keys_per_seat, passive: n.passives - (x.i === 0 ? 1 : 0) < (t.max_passive ?? Infinity) }
  }
  // On a card with locks the primary role counts too when it was rolled: the locks can rule out every variant within the
  // spice that serves it (section 18, "Nothing left within the gate").
  const fit = data.rules.role_fit?.[p.roles.primary]
  const rolledRole = bound ? [...(data.terms.roles[p.roles.primary]?.requires || []), ...(fit?.patterns ? [fit.patterns.map(id => `pattern:${id}`)] : [])].map(links => ({ links })) : []
  const fixed = new Set(given.flatMap(g => g.needs.filter(links => links.length === 1).flat())) // what the sources of a remix set
  const servesRolled = i => rolledRole.some(g => parts.some(q => q.ability?.i === i && meets(q, g)))
  for (const x of abil) {
    const v = x.pattern?.variants.find(y => y.id === x.a.variant)
    if (!v || v.min_spice <= card.spice) continue
    if (locks.has(abilityLock(x))) continue
    const left = placesLeft(x)
    // Could the card meet one of these links: it does, or its class can have the part, or there is a place for one more ability?
    const could = links => links.some(l => {
      const r = parseRef(l)
      const classes = data.terms[data.refKinds[r.kind]?.vocab]?.[r.id]?.classes
      return matches(data, l, P) || (r.kind === 'pattern' ? left.more : !classes || classes.includes(p.class))
    })
    const fitting = x.pattern.variants.filter(y => {
      const b = blockOf(data, x.a.pattern, y.id)
      const e = hcEntry(data, x.a.pattern, y.id)
      const keyOnly = e && data.rules.hard_control?.classes?.[e.class]?.key_kinds_only
      return (b.classes || []).includes(p.class) && tierRank(data, b.min_tier) <= ctx.tier && !(e && e.escape === null) && !(keyOnly && !b.kinds.some(k => isKeyKind(data, k))) &&
        b.kinds.some(k => (isKeyKind(data, k) ? left.key : left.passive)) && (b.requires || []).every(could) && !(b.excludes || []).some(l => fixed.has(l)) &&
        !(locks.has('crew') && !p.crew.passengers && bringsSeats(b)) // a locked crew without passenger seats
    })
    // The needs this ability is on the card for: a variant counts when its own block meets one of them (a pattern or
    // category link holds for every variant; passenger seats and what a lock needs only for a variant that brings them).
    const part = parts.find(q => q.ability === x)
    const why = part ? [...groups, ...rolledRole].filter(g => meets(part, g) && !meetsAtGate(g, part)) : []
    const variantMeets = (y, g) => g.by?.({ pattern: x.a.pattern, variant: y.id }) || g.links.some(l => {
      const r = parseRef(l)
      if (r.kind === 'pattern') return r.id === x.a.pattern
      if (r.kind === 'category') return r.id === x.pattern.category
      return r.kind === 'passengers' && brings(data, { pattern: x.a.pattern, variant: y.id }, l)
    })
    // One need is enough: seats that only this variant brings are not met by another variant that serves a second role.
    const leastOf = serving => serving.length > 0 && v.min_spice === Math.min(...serving.map(y => y.min_spice))
    const ok = why.length ? why.some(g => leastOf(fitting.filter(y => variantMeets(y, g)))) : neededPatterns.has(x.a.pattern) && leastOf(fitting)
    if (!ok) add('S6', `${x.at}/variant`, `variant '${v.id}' starts at spice ${v.min_spice}, above the card's ${card.spice}`)
  }
}
// The parts a card's flavour avoids (S4), whatever the spice.
function avoidedParts({ data, card, p }) {
  const avoided = data.terms['faction-flavours'][p.flavour]?.avoided || {}
  const out = []
  const kindOf = vid => Object.entries(data.refKinds).find(([, k]) => k.vocab === vid)?.[0]
  const check = (vid, id, at, lock, weapon) => { if ((avoided[vid] || []).includes(id)) out.push({ vid, id, at, lock, weapon, link: `${kindOf(vid)}:${id}` }) }
  ;(p.mobility.traits || []).forEach((t, i) => check('mobility-traits', t, `/parts/mobility/traits/${i}`, 'mobility'))
  check('mobility', p.mobility.base, '/parts/mobility/base', 'mobility')
  check('bodies', p.body.plan, '/parts/body/plan', 'body')
  check('sizes', p.body.size, '/parts/body/size', 'size')
  check('armour-classes', p.armour.class, '/parts/armour/class', 'armour')
  ;(p.armour.models || []).forEach((m, i) => check('armour-models', m, `/parts/armour/models/${i}`, 'armour'))
  ;(p.sensors.traits || []).forEach((s, i) => check('sensor-traits', s, `/parts/sensors/traits/${i}`, 'sensors'))
  check('crew-models', p.crew.model, '/parts/crew/model', 'crew')
  check('speed-bands', p.mobility.speed, '/parts/mobility/speed', 'speed')
  for (const { w, at, slot } of weaponsOf(card)) {
    const lock = slot === 'mode' ? 'modes' : slot
    check('weapon-families', w.family, `${at}/family`, lock)
    check('damage-types', w.damage, `${at}/damage`, lock)
    check('weapon-delivery', w.delivery, `${at}/delivery`, lock)
    check('aim-models', w.mount, `${at}/mount`, lock, w)
  }
  return out
}

// B1 to B3 and the flags of section 10.
function checkBalance(ctx, add) {
  const { data, card, p } = ctx
  const b = computeBalance(card, data)
  if (card.balance.power !== b.power) add('B1', '/balance/power', `power ${card.balance.power}; the points method gives ${b.power}`)
  if (card.balance.complexity !== b.complexity) add('B2', '/balance/complexity', `complexity ${card.balance.complexity}; the points method gives ${b.complexity}`)
  if (card.balance.cost_band !== b.cost_band) add('B3', '/balance/cost_band', `cost band '${card.balance.cost_band}'; the points method gives ${b.cost} ('${b.cost_band}')`)
  const flags = card.balance.flags
  const outside = !(data.rules.points.tier_bands?.[p.tier] || []).includes(b.cost_band)
  if (outside !== flags.includes('cost-outside-tier')) add('B3', '/balance/flags', outside ? `cost band '${b.cost_band}' is outside the ${p.tier} bands: the cost-outside-tier warning is missing` : 'cost-outside-tier, but the cost band is within the tier\'s bands')
  const off = avoidedParts(ctx).length > 0
  if (off !== flags.includes('off-flavour')) add('S4', '/balance/flags', off ? 'the card holds a part its flavour avoids: the off-flavour warning is missing' : 'off-flavour, but the card holds no part its flavour avoids')
  flags.forEach((f, i) => {
    if (data.terms['balance-flags'][f]?.severity === 'block') add('V', `/balance/flags/${i}`, `blocking flag '${f}' on a rolled card`)
    else if (!['cost-outside-tier', 'off-flavour'].includes(f)) add('B3', `/balance/flags/${i}`, `flag '${f}' has no rule that raises it`)
    if (flags.indexOf(f) !== i) add('B3', `/balance/flags/${i}`, `'${f}' is listed twice`)
  })
}

// T-a: the name check.
function checkNames({ data, card }, add) {
  const N = data.names_
  const name = card.text.name, sig = card.text.signature.name
  const nameWords = nameTokens(name)
  for (const w of nameWords) {
    if (w.length >= 3 && N.realWords.has(w.toLowerCase())) add('T-a', '/text/name', `'${w}' is a word of a real name`)
    if (N.sourceTerms.has(norm(w))) add('T-a', '/text/name', `'${w}' is a whole source term`)
  }
  if (N.whole.has(norm(name))) add('T-a', '/text/name', `'${name}' is a real name or a source term`)
  const sw = sig.split(' ')
  const noun = sw.length > 1 ? sw[sw.length - 1] : null
  for (const w of nameTokens(sw.slice(0, noun ? -1 : undefined).join(' '))) if (w.length >= 3 && N.realWords.has(w.toLowerCase())) add('T-a', '/text/signature/name', `'${w}' is a word of a real name`)
  for (const w of nameTokens(sig)) if (N.sourceTerms.has(norm(w))) add('T-a', '/text/signature/name', `'${w}' is a whole source term`)
  if (N.whole.has(norm(sig))) add('T-a', '/text/signature/name', `'${sig}' is a real name or a source term`)
  // The word in the signature's name is never a word of the working name (section 18).
  const own = new Set(nameWords.map(w => w.toLowerCase()))
  for (const w of nameTokens(sig)) if (own.has(w.toLowerCase())) add('S11', '/text/signature/name', `'${w}' is a word of the working name '${name}' too`)
}

// T-b on every text field, and S11: what each text field is built from.
function textFields(card) {
  const t = card.text, M = card.matchups
  return [
    ['/text/name', t.name], ['/text/pitch', t.pitch], ['/text/signature/name', t.signature.name], ['/text/signature/effect', t.signature.effect],
    ['/text/team_play_hook/text', t.team_play_hook.text],
    ...['as_user', 'as_target', 'teammates', 'tells'].map(k => [`/text/how_it_plays/${k}`, t.how_it_plays[k]]),
    ...t.how_it_plays.controls.map((c, i) => [`/text/how_it_plays/controls/${i}/action`, c.action]),
    ...['strengths', 'weaknesses', 'countered_by', 'counters'].flatMap(l => M[l].map((e, i) => [`/matchups/${l}/${i}/why`, e.why])),
    ...M.counterplay.map((s, i) => [`/matchups/counterplay/${i}`, s]),
  ]
}
function checkTexts(ctx, add) {
  const { data, card, p, abil } = ctx
  // The names and the controls are not lines of a pattern: only the lists of real names are read on them (section 18).
  const listsOnly = at => at === '/text/name' || at === '/text/signature/name' || at.includes('/controls/')
  for (const [at, s] of textFields(card)) {
    // The pitch is the template's opening, a colon, and the summary's first sentence, which starts a sentence of its
    // own with a capital letter: the two parts are read apart, so that first word is not taken for a name ('Reach'), and
    // the flavour's word in the opening, which is ours, is read by the lists only.
    const cut = at === '/text/pitch' ? s.indexOf(': ') : -1
    const found = cut >= 0 ? [...data.textCheck.leaks(s.slice(0, cut + 1), { listsOnly: true }), ...data.textCheck.leaks(s.slice(cut + 2))] : data.textCheck.leaks(s, { listsOnly: listsOnly(at) })
    if (found.length) add('T-b', at, `names a real game, franchise, faction, unit or wiki: ${[...new Set(found)].join(', ')}`)
  }
  const T = data.terms, X = data.texts, N = data.names, neutral = X.neutral || {}
  const fl = N[p.flavour] || {}
  const sig = abil[0]
  const sp = sig.pattern
  const v = sp?.variants.find(x => x.id === p.signature.variant)
  const text = card.text
  // name: one of the flavour's templates, each placeholder filled from the list of the same name.
  const esc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const templateRe = tpl => new RegExp(`^${tpl.split(/(\{[a-z_]+\})/).filter(Boolean).map(part => {
    const m = part.match(/^\{([a-z_]+)\}$/)
    return m ? `(?:${(fl.words?.[m[1]] || []).map(w => esc(w)).join('|')})` : esc(part)
  }).join('')}$`)
  // A locked name is yours: it may be in another flavour's style, or written by hand. The name check reads it all the same.
  if (!(card.locks || []).includes('name') && !(fl.templates || []).some(tpl => templateRe(tpl).test(text.name))) add('S11', '/text/name', `'${text.name}' is not built by a ${p.flavour} name template (${(fl.templates || []).join(', ')})`)
  if (!sp || !v) return
  // signature name: a name word of the flavour and a noun of the signature pattern's category.
  const sigWords = (fl.signature_words || []).flatMap(k => fl.words?.[k] || []).map(String)
  const nouns = N.signature_nouns?.[sp.category] || []
  const parts = text.signature.name.split(' ')
  if (parts.length !== 2 || !sigWords.includes(parts[0]) || !nouns.includes(parts[1])) add('S11', '/text/signature/name', `'${text.signature.name}' is not '{a ${p.flavour} name word} {${nouns.join('|')}}'`)
  // The input each ability sits on (T-c), from the layout and not from the card's own controls.
  const keyOf = abilityInputs(ctx)
  // signature effect: the variant's summary, with the card's key in it, or the neutral sentence when it names a real thing
  // or tells of a key the signature does not have.
  const summary = summaryLine(data, v.summary, keyOf[0])
  const summaryOk = summary !== null && !data.textCheck.leaks(summary).length
  const effect = summaryOk ? summary : neutral.signature_effect
  if (text.signature.effect !== effect) add('S11', '/text/signature/effect', `the effect is the variant's summary${summaryOk ? '' : ' (here the neutral sentence, T-b or T-c)'}: '${effect}'`)
  // pitch: '{A} {size} {flavour} {class_noun}: {first sentence of the summary}', cut to max_length (cutPitch). A
  // summary's opening 'No key:' is left out (section 18).
  const size = String(label(data, 'sizes', p.body.size)).toLowerCase()
  const head = `${/^[aeiou]/i.test(size) ? 'An' : 'A'} ${size} ${fl.flavour_word} ${fl.class_nouns?.[p.class]}:`
  const first = summary === null ? null : firstSentence(summary).replace(/^No key:\s*(.)/, (_, c) => c.toUpperCase())
  const pitch = cutPitch(`${head} ${first === null || data.textCheck.leaks(first).length ? neutral.pitch : first}`, head, X.templates?.pitch?.max_length ?? Infinity)
  if (text.pitch !== pitch) add('S11', '/text/pitch', `the pitch should be '${pitch}'`)
  // team-play hook: the first of the pattern's hooks the flavour favours, else its first; its text teammates[0].
  const hooks = sp.team_play?.hooks || []
  const favHooks = T['faction-flavours'][p.flavour]?.favoured?.['team-play-hooks'] || []
  const hook = hooks.find(h => favHooks.includes(h)) ?? hooks[0]
  if (text.team_play_hook.hook !== hook) add('S11', '/text/team_play_hook/hook', `the hook is '${hook}', the first of '${sp.id}' hooks the ${p.flavour} flavour favours (else its first)`)
  const PT = sp.player_translation || {}
  const hookText = passingFrom(data, PT.teammates, 0, neutral.team_play_hook)
  if (text.team_play_hook.text !== hookText) add('S11', '/text/team_play_hook/text', `the hook's text is '${hookText}'`)
  // as user: the signature's first as_user line that passes T-b and T-c, then the first sentence of each extra's.
  const users = abil.map((x, i) => {
    const key = keyOf[i]
    const lines = shownLines(data, x.pattern?.player_translation?.as_user).map(l => (i ? firstSentence(l) : l))
    // an ability without a key first takes the lines that say so (T-c)
    const saysNoKey = l => /\bno key\b/i.test(l)
    const inTurn = key === null ? [...lines.filter(saysNoKey), ...lines.filter(l => !saysNoKey(l))] : lines
    const line = inTurn.map(l => userLine(data, l, { profile: ctx.P, key })).find(l => l !== null && !data.textCheck.leaks(l).length)
    return line === undefined ? ['', neutral.as_user] : [line]
  })
  if (!sequenceMatches(text.how_it_plays.as_user, users)) add('S11', '/text/how_it_plays/as_user', `as_user is the signature's line '${users[0].at(-1)}' then the first sentence of each extra's line, each the first that passes T-b and T-c (${users.slice(1).map(u => `'${u.at(-1)}'`).join(', ')})`)
  // as target: the signature's as_target[0], then every hard-control escape line, none repeated (any order).
  const sigTarget = passingFrom(data, PT.as_target, 0, neutral.as_target)
  const escapes = []
  const HC = data.rules.hard_control || {}
  for (const x of abil) if (x.hc && x.hc.escape != null) escapes.push(shownLine(data, x.pattern.player_translation.as_target[x.hc.escape]))
  for (const { w } of ctx.weapons) {
    for (const e of HC.entries || []) if (e.term?.startsWith('delivery:') && e.escape_line && w.delivery === e.term.split(':')[1]) escapes.push(X.escapes?.[e.escape_line])
    if ((HC.weapon_families?.families || []).includes(w.family)) escapes.push(X.escapes?.[w.family])
  }
  const lines = [...new Set(escapes.filter(Boolean))].filter(l => l !== sigTarget)
  const asTarget = text.how_it_plays.as_target
  const anyOrder = (rest, left) => (left.length === 0 ? rest === '' : left.some((l, i) => (rest === l || rest.startsWith(l + ' ')) && anyOrder(rest.slice(l.length).replace(/^ /, ''), left.filter((_, j) => j !== i))))
  if (!(asTarget === sigTarget && !lines.length) && !(asTarget.startsWith(sigTarget) && anyOrder(asTarget.slice(sigTarget.length).replace(/^ /, ''), lines))) {
    add('S11', '/text/how_it_plays/as_target', `as_target is the signature's line '${sigTarget}' then the escape lines of its hard-control parts (${lines.length})`)
  }
  // teammates: the second teammates line (the first when there is only one); a line that gives way goes to the next one
  // that is not the hook's. tells: feedback[0].
  const several = (PT.teammates || []).length > 1
  const mates = passingFrom(data, PT.teammates, several ? 1 : 0, neutral.teammates, several ? [hookText] : [])
  if (text.how_it_plays.teammates !== mates) add('S11', '/text/how_it_plays/teammates', `teammates is '${mates}'`)
  const tells = passingFrom(data, PT.feedback, 0, neutral.tells)
  if (text.how_it_plays.tells !== tells) add('S11', '/text/how_it_plays/tells', `tells is '${tells}'`)
  // counterplay: the signature's counterplay[0] and [1], then each extra's counterplay[0]. A line that fails T-b, or that
  // the card shows already, gives way to the next passing line of the same list, or to the neutral sentence, which stands
  // on a card once. Only where the signature's list has one passing line left for both places, that line may stand alone.
  const cpWant = []
  let once = -1 // the place that may stay empty
  for (const [pt, k] of [[sp, 0], ...((sp.counterplay || []).length > 1 ? [[sp, 1]] : []), ...abil.slice(1).map(x => [x.pattern, 0])]) {
    const line = passingFrom(data, pt?.counterplay, k, neutral.counterplay, cpWant)
    if (cpWant.includes(line)) continue
    if (k === 1 && line === neutral.counterplay && cpWant.includes(passingFrom(data, pt.counterplay, k, null))) once = cpWant.length
    cpWant.push(line)
  }
  const sameLines = want => card.matchups.counterplay.length === want.length && want.every((l, i) => card.matchups.counterplay[i] === l)
  if (!sameLines(cpWant) && !(once >= 0 && sameLines(cpWant.filter((_, i) => i !== once)))) add('S11', '/matchups/counterplay', `counterplay is the signature's first two lines, then each extra's first (${cpWant.join(' | ')})`)
  // inspiration: every pattern on the card; up to max of the signature pattern's source units.
  const insp = card.inspiration
  if (!eqSet(insp.patterns, abil.map(x => x.a.pattern))) add('S11', '/inspiration/patterns', `the inspiration's patterns are the card's patterns (${abil.map(x => x.a.pattern).join(', ')})`)
  const maxUnits = X.templates?.inspiration?.max ?? Infinity
  const pool = sp.source_units || []
  if (insp.source_units.length > maxUnits || insp.source_units.some((u, i) => !pool.includes(u) || insp.source_units.indexOf(u) !== i)) {
    add('S11', '/inspiration/source_units', `up to ${maxUnits} of '${sp.id}' source units, none twice`)
  }
  checkControls(ctx, add)
}
/**
 * The input each ability of a card sits on, null for one without a key (K-f and section 18). The signature sits on Q; on
 * the primary weapon's button when it is fired with primary fire. The first key ability that implies a key-bound movement
 * trait sits on the movement key: that is one button, so a second one takes a key like any other. The rest take R, then
 * Shift, then Q when the signature leaves it free.
 */
function abilityInputs({ data, p, abil }) {
  const L = data.rules.layout || {}
  const fired = onPrimaryFire(p)
  const out = abil.map(() => null)
  const onKey = abil.filter(x => isKeyKind(data, x.a.kind))
  const moves = x => (x.block?.implies || []).some(l => l.startsWith('mobility-trait:') && data.terms['mobility-traits']?.[l.split(':')[1]]?.uses_key)
  if (fired) out[0] = p.armament.primary.seat === 'gunner' ? L.gunner_weapon : L.primary_weapon
  const mover = onKey.find(x => out[x.i] === null && moves(x))
  if (mover) out[mover.i] = L.key_bound_movement
  if (out[0] === null && isKeyKind(data, abil[0].a.kind)) out[0] = L.signature
  const free = [L.next_ability, L.fourth_key, L.signature].filter(k => !out.includes(k))
  for (const x of onKey) if (out[x.i] === null) out[x.i] = free.shift() ?? null
  return out
}
// S11 controls: one entry per bound input, with the seat that owns the part and its plain name (K-f): exactly these.
function checkControls(ctx, add) {
  const { data, card, p, abil } = ctx
  const L = data.rules.layout || {}
  const X = data.texts.templates?.controls?.actions || {}
  const want = [] // { seat, input, action }
  const fill = (tpl, values) => String(tpl).replace(/\{([a-z_]+)\}/g, (_, k) => values[k] ?? `{${k}}`)
  const A = p.armament
  const weapon = (w, input, tpl) => want.push({ seat: w.seat, input, action: fill(tpl, { weapon: label(data, 'weapon-families', w.family) }) })
  // K2: a signature fired with primary fire is the primary weapon, so that button is listed once, as the signature's.
  if (A.primary && !onPrimaryFire(p)) weapon(A.primary, A.primary.seat === 'gunner' ? L.gunner_weapon : L.primary_weapon, X.primary_weapon)
  // A gunner uses LMB for its gun; the secondary weapon goes on RMB when the same seat fires the primary weapon too.
  if (A.secondary) weapon(A.secondary, A.secondary.seat === 'gunner' && A.primary?.seat !== 'gunner' ? L.gunner_weapon : L.secondary_weapon, X.secondary_weapon)
  const inputs = abilityInputs(ctx)
  const carried = new Set()
  for (const x of abil) {
    if (!isKeyKind(data, x.a.kind)) continue
    for (const l of x.block?.implies || []) if (l.startsWith('mobility-trait:')) carried.add(l.split(':')[1])
    const fired = x.i === 0 && onPrimaryFire(p)
    want.push({ seat: fired ? A.primary.seat : x.a.seat, input: inputs[x.i], action: x.i === 0 ? fill(X.signature, { signature_name: card.text.signature.name }) : fill(X.next_ability, { ability: x.pattern?.name ?? x.a.pattern }) })
  }
  // A key-bound trait with no key ability behind it keeps an entry of its own.
  for (const t of p.mobility.traits) {
    if (data.terms['mobility-traits'][t]?.uses_key && !carried.has(t)) want.push({ seat: 'driver', input: L.key_bound_movement, action: fill(X.key_bound_movement, { trait: label(data, 'mobility-traits', t) }) })
  }
  const have = card.text.how_it_plays.controls
  const seats = data.terms['crew-models'][p.crew.model]?.seats || []
  let told = false
  const tell = (at, message) => { told = true; add('S11', at, message) }
  have.forEach((c, i) => {
    if (!seats.includes(c.seat)) tell(`/text/how_it_plays/controls/${i}/seat`, `seat '${c.seat}' is not a seat of this card`)
    if (!Object.values(L).includes(c.input)) tell(`/text/how_it_plays/controls/${i}/input`, `input '${c.input}' is not in the layout (${[...new Set(Object.values(L))].join(', ')})`)
    if (have.findIndex(d => d.seat === c.seat && d.input === c.input) !== i) tell(`/text/how_it_plays/controls/${i}`, `the ${c.seat} seat binds '${c.input}' twice`)
  })
  const line = c => `${c.seat} ${c.input} '${c.action}'`
  if (!told && !eqSet(have.map(line), want.map(line))) add('S11', '/text/how_it_plays/controls', `controls are one entry per bound input: ${want.map(line).join('; ')}`)
}

// ---- section 20: remix. A unit's facts are read from its own record in data/units.
/** What a source can give, as the typed links that one part of the card each must meet: { body, weapon, ability }, each
 *  left out when the source has none that a card can have. null: there is no such source. */
function remixSource(data, from) {
  const i = from.indexOf(':'), kind = from.slice(0, i), id = from.slice(i + 1)
  const rolls = pid => !!data.patterns[pid]?.generator && !['merged', 'rejected'].includes(data.patterns[pid].status)
  if (kind === 'pattern') return rolls(id) ? { ability: [[from]] } : null
  const u = kind === 'unit' ? data.units.find(x => x.id === id) : undefined
  if (!u) return null
  const onCards = (vid, t) => !!data.terms[vid]?.[t] && !data.terms[vid][t].source_only
  const out = {}
  if (onCards('classes', u.class)) {
    // its movement and then its body plan, unless a card of this class cannot have them (G1)
    let P = { class: u.class, weapons: [] }
    const body = []
    for (const [vid, field, link, value] of [['mobility', 'mobility', 'mobility', u.mobility.base], ['bodies', 'body', 'body', u.body.plan]]) {
      if (!onCards(vid, value) || clashes(data, { ...P, [field]: value }).length) continue
      P = { ...P, [field]: value }
      body.push([`${link}:${value}`])
    }
    if (body.length) out.body = [[`class:${u.class}`], ...body]
  }
  const order = { primary: 0, secondary: 1 }
  const guns = (u.armament || []).filter(w => w.slot !== 'passenger').map((w, k) => ({ w, k })).sort((a, b) => (order[a.w.slot] ?? 2) - (order[b.w.slot] ?? 2) || a.k - b.k)
  const main = guns.map(g => g.w.family).find(f => f !== 'adaptive' && onCards('weapon-families', f))
  if (main) out.weapon = [[`weapon:${main}`]]
  const able = [...new Set([...(u.abilities || []), ...(u.armament || [])].flatMap(x => x.patterns || []))].filter(rolls)
  if (able.length) out.ability = [able.map(pid => `pattern:${pid}`)]
  return out
}
/** The things a source can give (RM2), for a request; [] when there is no such source. */
export const remixGives = (data, from) => Object.keys(remixSource(data, from) ?? {})
/** What the card says its sources gave: [{ from, kind, needs }], needs null when the source cannot give that. */
const remixClaims = ({ data, card }) => (card.inspiration.remix_parts || []).flatMap(q => q.gives.map(kind => ({ from: q.from, kind, needs: remixSource(data, q.from)?.[kind] ?? null })))
const remixGiven = ctx => remixClaims(ctx).filter(g => g.needs)

function checkRemix(ctx, add) {
  const { data, card, p, P, remix } = ctx
  const of = card.inspiration.remix_of, parts = card.inspiration.remix_parts
  if (remix === null && (of || parts)) add('RM6', '/inspiration', 'the card names a remix, and none was asked for')
  if (!of && !parts) {
    if (remix) add('RM6', '/inspiration', 'a remix was asked for, and the card does not name it')
    return
  }
  if (!of || !parts || of.join(' ') !== parts.map(q => q.from).join(' ')) return add('RM6', '/inspiration', 'remix_of and remix_parts name the same sources in the same order')
  const { min, max } = data.rules.defaults.remix.sources
  if (of.length < min || of.length > max) add('RM1', '/inspiration/remix_of', `a remix has ${min} to ${max} sources, not ${of.length}`)
  of.forEach((from, i) => {
    if (of.indexOf(from) !== i) add('RM1', `/inspiration/remix_of/${i}`, `'${from}' is a source twice`)
    if (!remixSource(data, from)) add('RM1', `/inspiration/remix_of/${i}`, `'${from}' is not a researched unit or a pattern that a card can use`)
  })
  for (const kind of ['body', 'weapon']) {
    const by = parts.filter(q => q.gives.includes(kind)).map(q => q.from)
    if (by.length > 1) add('RM2', '/inspiration/remix_parts', `${by.join(' and ')} both give the ${kind}`)
  }
  for (const g of remixClaims(ctx)) {
    const at = `/inspiration/remix_parts/${of.indexOf(g.from)}`
    if (!g.needs) {
      if (remixSource(data, g.from)) add('RM2', at, `'${g.from}' has no ${g.kind} to give`)
      continue
    }
    // The main weapon has the family; an adaptive main weapon (A10) leaves it to another one.
    const first = g.kind === 'weapon' && p.armament.primary?.family !== 'adaptive' ? { ...P, weapons: [p.armament.primary].filter(Boolean) } : P
    for (const links of g.needs) if (!links.some(l => matches(data, l, first))) add('RM3', at, `'${g.from}' gives the ${g.kind}, and the card has not ${links.join(' or ')}`)
  }
  if (!remix) return
  if (of.join(' ') !== remix.map(q => q.from).join(' ')) return add('RM6', '/inspiration/remix_of', `the sources asked for are ${remix.map(q => q.from).join(', ')}`)
  remix.forEach((q, i) => {
    if (!!q.gives !== (parts[i].chosen === true)) add('RM6', `/inspiration/remix_parts/${i}/chosen`, `what '${q.from}' gives was ${q.gives ? '' : 'not '}chosen`)
    if (q.gives && !eqSet([...q.gives], parts[i].gives)) add('RM6', `/inspiration/remix_parts/${i}/gives`, `'${q.from}' was asked for the ${q.gives.join(' and the ')}`)
  })
}

// Section 19: the workshop's parts on the card. asked: what the player asked for, when it is known.
function checkBuild({ data, card, p, asked }, add) {
  const b = card.build
  if (!b) {
    if (asked) add('W3', '/build', 'the workshop was asked for parts, and the card has no build')
    return
  }
  const shop = data.workshop
  if (!shop) return add('W3', '/build', 'the card has a build, and the data has no workshop')
  const { rules, parts: lists, words } = shop
  const main = p.armament.primary?.family ?? null
  const slot = at => (at === 'inside2' ? 'inside' : at)
  const suits = x => (x.classes || []).includes(p.class) && (!x.fit?.base || x.fit.base.includes(p.mobility.base)) && (!x.fit?.plan || x.fit.plan.includes(p.body.plan)) && !(x.fit?.not || []).includes(p.body.plan)
  const nameOfPlace = at => (at === 'action' ? 'Main gun' : at === 'twist' ? 'Breaks a rule' : (words.slots[p.body.plan] || words.slots[p.class] || {})[slot(at)])
  const listOf = { action: lists.actions, gun: lists.guns, fitting: lists.fittings, twist: lists.twists }

  // One part against the data.
  const judge = (x, at) => {
    const item = listOf[x.kind].find(i => i.id === x.id)
    if (!item) return add('W3', at, `there is no ${x.kind} '${x.id}'`)
    const place = x.kind === 'action' || x.kind === 'twist' ? x.kind : item.slot
    if (slot(x.at) !== place) add('W3', at, `'${x.id}' goes on ${place}, not on ${x.at}`)
    if (x.hand && x.kind !== 'gun') add('W4', at, `'${x.id}' is not a gun, so nobody fires it`)
    const says = x.hand && item.hand ? item.hand : item
    const costs = item.cost || { price: 0, speed: 0 }
    if (x.does !== says.does || x.drawback !== says.drawback) add('W7', at, `the texts of '${x.id}' are not the data's`)
    if (x.cost.price !== costs.price || x.cost.speed !== costs.speed) add('W7', at, `'${x.id}' costs ${costs.price}% price and ${costs.speed}% speed, the card says ${x.cost.price}% and ${x.cost.speed}%`)
    if (x.kind === 'action' ? x.fire !== item.fire : x.fire !== undefined) add('W7', at, `'${x.id}' does not fire that way`)
    if (x.kind === 'action' ? !main || x.family !== main || !item.families.includes(main) : !suits(item)) add('W10', at, `'${x.id}' does not suit a ${p.class} with ${p.mobility.base}, ${p.body.plan} and ${main ?? 'no main weapon'}`)
    if (x.kind === 'gun' ? !item.families.includes(x.family) : x.kind !== 'action' && x.family !== undefined) add('W10', at, `'${x.id}' cannot be ${x.family}`)
    if (x.where !== nameOfPlace(x.at)) add('W10', at, `the place ${x.at} is called '${nameOfPlace(x.at)}' here, not '${x.where}'`)
  }
  b.parts.forEach((x, i) => judge(x, `/build/parts/${i}`))
  b.choice.forEach((x, i) => {
    judge(x, `/build/choice/${i}`)
    if (x.kind !== 'fitting' || b.parts.some(y => y.id === x.id)) add('W3', `/build/choice/${i}`, `'${x.id}' is not a new piece of gear`)
  })

  // W3, W4, W6: how many.
  const on = b.parts.map(x => x.at)
  for (const at of new Set(on)) if (on.filter(x => x === at).length > 1) add('W3', '/build/parts', `the place ${at} holds more than one part`)
  const guns = b.parts.filter(x => x.kind === 'gun'), placed = guns.length + b.parts.filter(x => x.kind === 'fitting').length
  const twists = b.parts.filter(x => x.kind === 'twist').length
  if (placed > rules.parts.max) add('W3', '/build/parts', `${placed} parts, more than ${rules.parts.max}`)
  if (guns.length > rules.guns.max) add('W4', '/build/parts', `${guns.length} extra guns, more than ${rules.guns.max}`)
  const barrels = guns.reduce((n, x) => n + ((lists.guns.find(g => g.id === x.id)?.name || '').includes('{guns}') ? 2 : 1), 0) + (main ? 1 : 0) + (p.armament.secondary ? 1 : 0)
  if (b.guns !== barrels) add('W4', '/build/guns', `${b.guns} weapons, and the unit has ${barrels}`)
  if (asked) {
    // A part that was picked, kept, swapped or taken off is a choice of its own, so only the counts nobody touched are exact.
    const byHand = [...Object.keys(asked.keep || {}), ...Object.keys(asked.swap || {})]
    const count = Math.max(asked.guns ?? 0, asked.parts ?? rules.parts.default)
    if (!byHand.some(at => at !== 'action' && at !== 'twist')) {
      const from = rules.guns_from[p.class] || rules.guns_from.default
      const places = [...new Set([...lists.guns, ...lists.fittings].map(x => x.slot))].flatMap(s => (s === 'inside' ? ['inside', 'inside2'] : [s]))
      // the second place inside needs a second part that suits: a part is on a unit once
      const takes = list => places.filter(at => list.filter(x => x.slot === slot(at) && suits(x) && (main || !x.needs_main)).length > (at === 'inside2' ? 1 : 0))
      const forGuns = takes(lists.guns), forGear = takes(lists.fittings)
      const wantGuns = Math.min(asked.guns ?? (main ? from.filter(n => count >= n).length : 0), forGuns.length)
      const room = forGear.length + Math.min(wantGuns, forGuns.filter(at => !forGear.includes(at)).length)
      if (guns.length !== wantGuns) add('W4', '/build/parts', `${guns.length} extra guns, and the request gives ${wantGuns}`)
      if (placed !== Math.min(count, room)) add('W3', '/build/parts', `${placed} parts, and the request gives ${Math.min(count, room)}`)
      const alone = guns.filter(x => !x.hand).length, wantAlone = Math.min(asked.self ?? guns.length, guns.length)
      if (alone !== wantAlone) add('W4', '/build/parts', `${alone} guns shoot by themselves, and the request gives ${wantAlone}`)
    }
    const chance = rules.twist_chance[card.spice]
    if (!byHand.includes('twist') && ((chance === 0 && twists) || (chance === 100 && !twists))) add('W6', '/build/parts', `${twists} rule-breakers at spice ${card.spice}, where ${chance} in 100 units have one`)
  }

  // W7, W8: the sums.
  const sum = k => b.parts.reduce((n, x) => n + x.cost[k], 0)
  for (const k of ['price', 'speed']) if (b.cost[k] !== sum(k)) add('W7', `/build/cost/${k}`, `${b.cost[k]}%, and the parts add up to ${sum(k)}%`)
  const steps = rules.price_steps.filter(n => sum('price') >= n).length
  if (b.cost_steps !== steps) add('W8', '/build/cost_steps', `${b.cost_steps} bands for ${sum('price')}% on top; it is ${steps}`)
  const power = Math.min(10, card.balance.power + Math.floor(guns.length / 2) + Math.floor(placed / 4) + twists)
  if (b.power !== power) add('W8', '/build/power', `${b.power}; the card's ${card.balance.power}, ${guns.length} guns, ${placed} parts and ${twists} rule-breakers give ${power}`)

  // W5: a pair is about two pieces of the unit; W12: no real names.
  const pieces = [...on, 'signature', ...(p.armament.secondary ? ['secondary'] : []), ...(main ? ['action'] : [])]
  b.links.forEach((l, i) => { if (l.from === l.to || !pieces.includes(l.from) || !pieces.includes(l.to)) add('W5', `/build/links/${i}`, `${l.from} and ${l.to} are not two pieces of this unit`) })
  const texts = [['/build/noun', b.noun], ['/build/pitch', b.pitch], ...['links', 'fight'].flatMap(k => b[k].map((x, i) => [`/build/${k}/${i}/text`, x.text])), ...b.holes.map((x, i) => [`/build/holes/${i}`, x]),
    ...['parts', 'choice'].flatMap(k => b[k].flatMap((x, i) => ['name', 'does', 'drawback'].map(f => [`/build/${k}/${i}/${f}`, x[f]])))]
  for (const [at, s] of texts) for (const name of data.textCheck.leaks(s, { listsOnly: true })) add('W12', at, `the text names '${name}'`)
}

const CHECKS = [
  checkDataVersion, checkInputs, checkTerms, checkCounts, checkAbilities, checkKeys, checkSeats, checkHardControl, checkCounters, checkStrengths,
  checkDeath, checkCrew, checkWeapons, checkRoles, checkModes, checkSpice, checkBalance, checkNames, checkTexts, checkBuild, checkRemix,
]

// ==================================================================== the validator's card rules, on a batch
// scripts/validate.mjs exports validate(root), which reads data/vocab, data/patterns, data/units, data/games.json,
// data/pattern-registry.json, schemas/ and every docs/examples/*concept-card*.json. The cheapest way to run its card
// rules on many cards without changing it: copy those folders once into a throwaway folder, write the cards there as
// docs/examples/concept-card.<n>.json, and call validate() once. Its pass 2 runs only when pass 1 (every file against
// its schema) is clean, so a card that fails the card schema is kept out of the batch and reported here as CS.
/** Runs the validator's card rules on `cards`. Returns { problems: one list per card, dataErrors }. */
export function validateCards(cards, rootOrData = REPO_ROOT) {
  const data = typeof rootOrData === 'string' ? null : rootOrData
  const root = data ? data.root : rootOrData
  const schema = data ? data.validateCardSchema : loadCheckData(root).validateCardSchema
  const problems = cards.map(() => [])
  const dataErrors = []
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'check-cards-'))
  try {
    for (const p of ['data/vocab', 'data/patterns', 'data/units', 'data/games.json', 'data/pattern-registry.json', 'schemas']) {
      const src = path.join(root, ...p.split('/'))
      if (fs.existsSync(src)) fs.cpSync(src, path.join(tmp, ...p.split('/')), { recursive: true })
    }
    fs.mkdirSync(path.join(tmp, 'docs', 'examples'), { recursive: true })
    const width = String(cards.length).length
    const fileOf = new Map()
    cards.forEach((c, i) => {
      if (!schema(c)) {
        for (const e of schema.errors) problems[i].push({ code: 'CS', path: e.instancePath || '/', message: e.message })
        return
      }
      const f = `docs/examples/concept-card.${String(i).padStart(width, '0')}.json`
      fs.writeFileSync(path.join(tmp, ...f.split('/')), JSON.stringify(c))
      fileOf.set(f, i)
    })
    const res = validate(tmp)
    for (const e of res.errors) {
      const f = e.slice(0, e.indexOf(': '))
      if (fileOf.has(f)) problems[fileOf.get(f)].push({ code: 'V', path: '/', message: e.slice(f.length + 2) })
      else dataErrors.push(e)
    }
    // pass 2 did not run: say so on every card rather than let the batch pass
    if (res.warnings.some(w => w.startsWith('JSON or schema errors were found'))) for (const i of fileOf.values()) problems[i].push({ code: 'V', path: '/', message: "the validator's rule checks did not run (schema errors in the data)" })
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
  return { problems, dataErrors }
}

/** Every problem of every card: this checker's rules, and the validator's card rules unless options.validator is false. */
export function checkCards(cards, data, { validator = true } = {}) {
  const out = cards.map(c => checkCard(c, data))
  let dataErrors = []
  if (validator) {
    const v = validateCards(cards, data)
    v.problems.forEach((ps, i) => out[i].push(...ps.filter(x => x.code === 'V')))
    dataErrors = v.dataErrors
  }
  return { problems: out, dataErrors }
}

// ==================================================================== command
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const ri = args.indexOf('--root')
  const root = ri >= 0 ? path.resolve(args[ri + 1] || '.') : REPO_ROOT
  const files = args.filter((a, i) => !a.startsWith('--') && !(ri >= 0 && i === ri + 1))
  if (!files.length) {
    console.log('Usage: node scripts/check-cards.mjs [--root <dir>] [--no-validator] <card.json> [<card.json> ...]')
    process.exit(2)
  }
  let bad = 0, total = 0
  const cards = [], where = []
  for (const f of files) {
    try {
      const doc = JSON.parse(fs.readFileSync(f, 'utf8'))
      const list = Array.isArray(doc) ? doc : [doc]
      list.forEach((c, i) => { cards.push(c); where.push(Array.isArray(doc) ? `${f}#${i}` : f) })
    } catch (e) {
      console.log(`${f}: can't read it (${e.message})`)
      bad++
    }
  }
  const data = loadCheckData(root)
  for (const m of data.dataProblems) console.log(`DATA ${m}`)
  const { problems, dataErrors } = checkCards(cards, data, { validator: !args.includes('--no-validator') })
  for (const m of dataErrors) console.log(`DATA ${m}`)
  problems.forEach((ps, i) => {
    total++
    if (ps.length) bad++
    for (const x of ps) console.log(`${where[i]} ${x.code} ${x.path}: ${x.message}`)
  })
  console.log(`${total} card(s), ${problems.filter(ps => ps.length).length} with problems, ${problems.reduce((n, ps) => n + ps.length, 0)} problem(s)`)
  process.exitCode = bad || data.dataProblems.length || dataErrors.length ? 1 : 0
}
