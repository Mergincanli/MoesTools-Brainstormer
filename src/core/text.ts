// Step 17, the card's text (section 11): the name, the pitch, the signature's name and effect, the team-play hook, how
// it plays (as user, as target, teammates, tells, controls), the counterplay and the inspiration. Every template and
// neutral sentence comes from data/generator/texts.json and every word from names.json.
//
// The text check (T-b) runs on every line: a line that names a real thing never goes on the card. A field with one
// value (a summary, a reason) then takes its neutral sentence; a field with several lines takes the next line that
// passes and is not on the card yet, and the neutral sentence when there is none (section 18). A line that does not
// fit the card is passed over in the same way (T-c, fit.ts). Readings (reported):
// the pitch keeps its frame and puts the neutral sentence where the summary was; "A" and "An", which the pitch's
// template names, are the only words written here.
import { categoryOf, term, type Index } from './data.ts'
import type { Dice } from './dice.ts'
import { diceFor } from './dice.ts'
import { summaryFor, TELLS_NO_KEY, userLineFor, withoutNotes } from './fit.ts'
import { abilitiesOf, isKeyKind, impliedKeyTraits, signatureIsPrimaryFire } from './keys.ts'
import { nameProblem, realNameInLine } from './names.ts'
import { summaryOf } from './patterns.ts'
import type { Matchups } from './matchups.ts'
import type { AbilityDraft, Draft, DraftParts, NameStyle, Pattern, TraceEntry, WeaponDraft } from './types.ts'

interface PlayerTranslation {
  as_user?: string[]
  as_target?: string[]
  teammates?: string[]
  feedback?: string[]
}

const pt = (p: Pattern): PlayerTranslation => ((p as unknown as { player_translation?: PlayerTranslation }).player_translation ?? {})
const counterplayOf = (p: Pattern): string[] => ((p as unknown as { counterplay?: string[] }).counterplay ?? [])
const hooksOf = (p: Pattern): string[] => ((p as unknown as { team_play?: { hooks?: string[] } }).team_play?.hooks ?? [])
const sourceUnitsOf = (p: Pattern): string[] => ((p as unknown as { source_units?: string[] }).source_units ?? [])

/** The first sentence of a text (up to its first full stop, question or exclamation mark that ends a sentence). */
export function firstSentence(s: string): string {
  const m = /^.*?[.!?](?=\s|$)/su.exec(s.trim())
  return (m ? m[0] : s).trim()
}

/** A sentence without its opening "No key:", for the pitch, where that note would stand right behind the colon. */
export function withoutNoKey(s: string): string {
  const rest = s.replace(/^No key:\s*/, '')
  return rest === s ? s : rest.charAt(0).toUpperCase() + rest.slice(1)
}

/** Words a cut text never ends on (section 18, the review passes). */
const DANGLING = /\s+(?:a|an|the|of|to|from|for|with|without|and|or|but|as|at|in|on|by|after|before|into|onto|over|under|until|while|when|that|which|its|their|your)$/iu

/** Section 18: a text longer than `max` is cut after the last whole word that fits (a closing bracket behind it stays when
 *  it fits). When that leaves a clause unfinished (neither a mark nor the end of the sentence follows, or a bracket is
 *  still open), it is cut back to the last comma, semicolon, colon or bracket, that mark dropped (a closing bracket stays).
 *  When a bracket is still open there, or fewer than three words stand between that mark and the one before it, back to
 *  that one; so too when the mark is the one right behind the cut. The cut-back
 *  never reaches into the opening words before the summary and keeps at least half the allowed length. Never on a word that
 *  needs a next one, and with no dots added. A text that fits is untouched. */
export function cutAtWord(s: string, max: number, opening = 0): string {
  if (s.length <= max) return s
  let end = Math.max(0, ...[...s.matchAll(/[^\s,;:()[\]]*[^\s,;:()[\].!?]/gu)].map(m => m.index + m[0].length).filter(e => e <= max))
  if (end < max && /[)\]]/u.test(s[end] ?? '')) end++
  const isOpen = (e: number): boolean => s.slice(0, e).replace(/[^([]/gu, '').length > s.slice(0, e).replace(/[^)\]]/gu, '').length
  const whole = /[)\]]/u.test(s[end - 1] ?? '') || /^[.!?]*$/u.test(s.slice(end))
  if (isOpen(end) || !whole) {
    const marks = [...s.slice(0, end).matchAll(/[,;:()[\]]/gu)].map(m => ({ at: m.index, end: /[)\]]/u.test(m[0]) ? m.index + 1 : m.index })).filter(m => m.at >= opening && m.end >= max / 2)
    if (/^[.!?]*[,;:]/u.test(s.slice(end))) marks.push({ at: end, end }) // a mark right behind the cut: the clause is whole
    const between = (i: number): number => s.slice((marks[i - 1]?.at ?? 0) + 1, marks[i]?.at).split(/\s+/u).filter(Boolean).length
    let i = marks.length - 1
    while (i > 0 && (isOpen(marks[i]?.end ?? 0) || between(i) < 3)) i--
    end = marks[i]?.end ?? end
  }
  let cut = s.slice(0, end)
  for (let last = ''; last !== cut; ) {
    last = cut
    cut = cut.replace(/[\s,;:([]+$/u, '').replace(DANGLING, '')
  }
  return cut
}

/** The card's text lines so far (a line is never shown twice) and the check (T-b). Every line is read without its
 *  bracketed parts that name a real thing (T-c). */
class Lines {
  readonly used = new Set<string>()
  private readonly ix: Index
  constructor(ix: Index) {
    this.ix = ix
  }
  ok(line: string | undefined): line is string {
    return typeof line === 'string' && line.trim().length > 0 && realNameInLine(this.ix, line) === undefined
  }
  clean(line: string): string {
    return withoutNotes(this.ix, line)
  }
  /** One value: the line if it passes, else the neutral sentence. */
  one(line: string | undefined, neutral: string): string {
    const shown = line === undefined ? undefined : this.clean(line)
    const out = this.ok(shown) ? shown : neutral
    this.used.add(out)
    return out
  }
  /** Several lines: the first that passes and is not on the card yet, from `start` (then from the first); undefined
   *  when none does. `shape` gives a line as it is shown, or undefined when it does not fit the card. */
  next(lines: readonly string[], start = 0, shape: (s: string) => string | undefined = s => s): string | undefined {
    for (const raw of [...lines.slice(start), ...lines.slice(0, start)]) {
      const line = shape(this.clean(raw))
      if (this.ok(line) && !this.used.has(line)) {
        this.used.add(line)
        return line
      }
    }
    return undefined
  }
}

const pick = <T>(dice: Dice, list: readonly T[]): T | undefined => (list.length ? list[dice.below(list.length)] : undefined)

/** A flavour's name words (names.json). */
const styleOf = (ix: Index, flavour: string | undefined): NameStyle | undefined => (ix.data.names as unknown as Record<string, NameStyle | undefined>)[flavour ?? '']

/** One template of texts.json, with the fields the text step reads. */
interface Template {
  template?: string
  max_length?: number
  actions?: Record<string, string>
  max?: number
}
const templateOf = (ix: Index, name: string): Template => (ix.data.texts.templates[name] ?? {}) as Template

/** The working name by the flavour's templates in names.json, each placeholder a word of the list of its name. */
function workingName(ix: Index, d: Draft): { name: string; problem?: string } {
  if (d.name !== undefined) return { name: d.name, problem: nameProblem(ix, d.name) }
  const style = styleOf(ix, d.parts.flavour)
  if (!style) return { name: '', problem: `names.json has no names for flavour ${d.parts.flavour}` }
  const dice = diceFor(d.seed, 'text.name', d.attempt)
  const template = pick(dice, style.templates) ?? ''
  const name = template.replace(/\{(\w+)\}/g, (_: string, key: string) => String(pick(dice, style.words[key] ?? []) ?? ''))
  return { name, problem: nameProblem(ix, name) }
}

/** The signature's name: a word of the flavour's signature_words lists, never a word of the card's working name
 *  (drawn again on the same dice until it differs, section 18), then a noun for the pattern's category. */
function signatureName(ix: Index, d: Draft, cardName: string): { name: string; problem?: string } {
  const style = styleOf(ix, d.parts.flavour)
  const cat = categoryOf(ix, d.parts.signature?.pattern ?? '') ?? ''
  const nouns = (ix.data.names as unknown as { signature_nouns?: Record<string, string[]> }).signature_nouns?.[cat] ?? []
  const words = (style?.signature_words ?? []).flatMap((list: string) => (style?.words[list] ?? []).map(String))
  const dice = diceFor(d.seed, 'text.signature.name', d.attempt)
  const taken = new Set(cardName.split(/[^\p{L}\p{N}]+/u).filter(Boolean))
  if (!words.some(w => !taken.has(w))) return { name: '', problem: `every signature word of ${d.parts.flavour} is a word of the name ${cardName}` }
  let word = pick(dice, words)
  while (word !== undefined && taken.has(word)) word = pick(dice, words)
  const noun = pick(dice, nouns)
  if (!word || !noun) return { name: '', problem: `names.json has no signature words for ${d.parts.flavour} or no nouns for category ${cat}` }
  const name = (templateOf(ix, 'signature_name').template ?? '').replace('{name_word}', word).replace('{category_noun}', noun)
  return { name, problem: nameProblem(ix, name, [noun]) }
}

/** The hard-control parts of the card and their escape lines (HC4, HC7): an ability's own as-target line at its
 *  escape index, the line for a latch delivery, or the line for a weapon of an HC7 family. Undefined when one has none. */
export function escapeLines(ix: Index, p: DraftParts): string[] | undefined {
  const out: string[] = []
  const hc = ix.data.rules.hard_control
  const escapes = (ix.data.texts as unknown as { escapes?: Record<string, string> }).escapes ?? {}
  for (const a of abilitiesOf(p)) {
    const e = hc.entries.find(x => x.pattern === a.pattern && (x.variants === 'all' ? !(x.except ?? []).includes(a.variant ?? '') : (x.variants ?? []).includes(a.variant ?? '')))
    if (!e) continue
    const pat = ix.patternById.get(a.pattern ?? '')
    const line = typeof e.escape === 'number' && pat ? pt(pat).as_target?.[e.escape] : undefined
    if (!line) return undefined
    out.push(line)
  }
  // A latch delivery (HC4) and a weapon of the cryo, emp, psionic or magnetic family (HC7) owe their escape lines, a
  // second form's weapon included (section 18).
  const formWeapons = (p.modes ?? []).flatMap(m => m.armament ?? [])
  const weapons = [p.armament.primary, p.armament.secondary, ...(p.armament.conditional ?? []).map(c => c.weapon), ...formWeapons].filter((w): w is WeaponDraft => !!w)
  for (const e of hc.entries) {
    if (!e.term || !e.escape_line) continue
    const [kind, id] = e.term.split(':')
    if (kind === 'delivery' && weapons.some(w => w.delivery === id)) out.push(escapes[e.escape_line] ?? '')
  }
  for (const f of hc.weapon_families?.families ?? []) if (weapons.some(w => w.family === f)) out.push(escapes[f] ?? '')
  return out.some(l => !l) ? undefined : out
}

export interface CardText {
  name: string
  pitch: string
  signature: { name: string; effect: string }
  team_play_hook: { hook: string; text: string }
  how_it_plays: { as_user: string; as_target: string; teammates: string; controls: Array<{ seat: string; input: string; action: string }>; tells: string }
}

/** The controls (K-f, section 18): one entry per bound input, by rules.json layout; and the input of each ability, in
 *  the card's order (undefined for one that is not on a key). */
export function controlsOf(ix: Index, p: DraftParts, sigName: string): { controls: CardText['how_it_plays']['controls']; inputs: Array<string | undefined> } {
  const L = ix.data.rules.layout
  const acts = templateOf(ix, 'controls').actions ?? {}
  const out: CardText['how_it_plays']['controls'] = []
  const inputs: Array<string | undefined> = abilitiesOf(p).map(() => undefined)
  const label = (list: string, id: string | undefined): string => (id !== undefined ? term(ix, list, id)?.label ?? id : '')
  const fill = (slot: string, values: Record<string, string>): string => (acts[slot] ?? '').replace(/\{(\w+)\}/g, (_: string, k: string) => values[k] ?? '')
  const add = (seat: string, slot: string, values: Record<string, string>): void => {
    const input = L[slot]
    if (input !== undefined) out.push({ seat, input, action: fill(slot, values) })
  }
  const a = p.armament
  // K2, K-f: a signature that is the primary weapon takes that weapon's button, and the button has one entry.
  const fired = signatureIsPrimaryFire(p) && !!a.primary
  if (a.primary && fired) {
    const input = L[a.primary.seat === 'gunner' ? 'gunner_weapon' : 'primary_weapon']
    inputs[0] = input
    if (input !== undefined) out.push({ seat: a.primary.seat ?? 'driver', input, action: fill('signature', { signature_name: sigName }) })
  } else if (a.primary) add(a.primary.seat ?? 'driver', a.primary.seat === 'gunner' ? 'gunner_weapon' : 'primary_weapon', { weapon: label('weapon-families', a.primary.family) })
  // A gunner fires its gun with LMB; when the gunner seat also fires the primary (seat swap, needs crew), the second gun
  // keeps RMB.
  const gunnerLmb = a.secondary?.seat === 'gunner' && a.primary?.seat !== 'gunner'
  if (a.secondary) add(a.secondary.seat ?? 'driver', gunnerLmb ? 'gunner_weapon' : 'secondary_weapon', { weapon: label('weapon-families', a.secondary.family) })
  // Abilities on keys: the signature on Q, the first extra on R, the next on Shift; one that implies a key-bound movement
  // trait sits on Space, as the movement key. A passive or triggered ability has no entry. Reading (reported): when the
  // signature is passive or on primary fire, a third key extra takes the free Q.
  const traitsWithAbility = new Set<string>()
  let movementUsed = false
  const free = ['next_ability', 'fourth_key', ...(isKeyKind(ix, p.signature?.kind) && !fired ? [] : ['signature'])]
  abilitiesOf(p).forEach((ab: AbilityDraft, i) => {
    if (!isKeyKind(ix, ab.kind)) return
    const traits = impliedKeyTraits(ix, ab)
    if (i === 0 && fired) {
      for (const t of traits) traitsWithAbility.add(t) // on primary fire, and the movement with it
      return
    }
    const name = ix.patternById.get(ab.pattern ?? '')?.name ?? ab.pattern ?? ''
    if (traits.length && !movementUsed) {
      // On the movement key, named as the ability is on any other key (section 18).
      movementUsed = true
      for (const t of traits) traitsWithAbility.add(t)
      const input = L.key_bound_movement
      inputs[i] = input
      if (input !== undefined) out.push({ seat: ab.seat ?? 'driver', input, action: i === 0 ? fill('signature', { signature_name: sigName }) : fill('next_ability', { ability: name }) })
      return
    }
    const slot = i === 0 ? 'signature' : free.shift()
    inputs[i] = slot && L[slot]
    if (i === 0) add(ab.seat ?? 'driver', 'signature', { signature_name: sigName })
    else if (slot) add(ab.seat ?? 'driver', slot, slot === 'signature' ? { signature_name: name } : { ability: name })
  })
  // A key-bound trait under a passive ability keeps its own key, on Space.
  for (const t of p.mobility.traits ?? []) {
    if (term(ix, 'mobility-traits', t)?.uses_key !== true || traitsWithAbility.has(t) || movementUsed) continue
    movementUsed = true
    add('driver', 'key_bound_movement', { trait: label('mobility-traits', t) })
  }
  return { controls: out, inputs }
}

/**
 * The card's text, or why it cannot have one (a name that fails the name check: the block flag name-collision; a
 * hard-control part with no escape line: hard-control-without-escape; no control at all). `band` is the card's cost
 * band (a line that calls the unit cheap goes on a cheap card only, T-c).
 */
export function textOf(ix: Index, d: Draft, m: Matchups, band: string): { text: CardText; counterplay: string[]; whys: Matchups; trace: TraceEntry[] } | { flag?: string; problem: string } {
  const p = d.parts
  const T = ix.data.texts
  const neutral = T.neutral as Record<string, string>
  const lines = new Lines(ix)
  const sig = p.signature as AbilityDraft
  const sp = ix.patternById.get(sig.pattern ?? '') as Pattern
  const extras = (p.abilities ?? []).map(a => ix.patternById.get(a.pattern ?? '') as Pattern)
  const trace: TraceEntry[] = []
  const name = workingName(ix, d)
  if (name.problem) return { flag: 'name-collision', problem: name.problem }
  trace.push({ field: 'text.name', value: name.name, how: d.name !== undefined ? 'locked' : 'rolled', rule: 'section 11 (name style), T-a', candidates: 0 })
  const sn = signatureName(ix, d, name.name)
  if (sn.problem) return { flag: 'name-collision', problem: sn.problem }
  trace.push({ field: 'text.signature.name', value: sn.name, how: 'rolled', rule: 'section 11 (signature name), T-a', candidates: 0 })
  // The pitch: the template, the summary's first sentence without the note that it needs no key, cut at a word
  // (section 18).
  const { controls, inputs } = controlsOf(ix, p, sn.name)
  const summary = summaryFor(ix, summaryOf(ix, sp.id, sig.variant), inputs[0])
  const style = styleOf(ix, p.flavour)
  const size = (term(ix, 'sizes', p.body.size ?? '')?.label ?? p.body.size ?? '').toLowerCase()
  const lead = lines.one(summary && withoutNoKey(firstSentence(summary)), neutral.pitch ?? '')
  const pitchTemplate = templateOf(ix, 'pitch')
  const article = /^[aeiou]/i.test(size) ? 'An' : 'A'
  const frame = (pitchTemplate.template ?? '').replace('{A}', article).replace('{size}', size).replace('{flavour}', style?.flavour_word ?? '').replace('{class_noun}', style?.class_nouns[p.class ?? ''] ?? '')
  const opening = frame.indexOf('{summary}')
  const pitch = cutAtWord(frame.replace('{summary}', lead), pitchTemplate.max_length ?? 160, opening < 0 ? 0 : opening)
  const effect = lines.one(summary, neutral.signature_effect ?? '')
  // The team-play hook: the first of the pattern's hooks the flavour favours, else its first; its line the first
  // teammates line.
  const favoured = (term(ix, 'faction-flavours', p.flavour ?? '')?.favoured?.['team-play-hooks'] ?? []) as string[]
  const hooks = hooksOf(sp)
  const hook = hooks.find(h => favoured.includes(h)) ?? hooks[0] ?? ''
  const team = pt(sp).teammates ?? []
  const hookText = lines.next(team, 0) ?? lines.one(undefined, neutral.team_play_hook ?? '')
  // How it plays. Each ability gives one line for the player, the extras the first sentence of theirs; a line that
  // tells of a key or a unit this card does not have is passed over, and the key is the one the card uses (T-c). An
  // ability without a key first takes the lines that say so.
  const userLine = (ab: AbilityDraft, i: number): string | undefined => {
    const own = (pt(i === 0 ? sp : (extras[i - 1] as Pattern)).as_user ?? []).map(l => (i === 0 ? l : firstSentence(l)))
    const noKey = own.filter(l => inputs[i] === undefined && TELLS_NO_KEY.test(l))
    return lines.next([...noKey, ...own.filter(l => !noKey.includes(l))], 0, l => userLineFor(ix, l, { parts: p, band, kind: ab.kind, input: inputs[i] }))
  }
  const userParts = abilitiesOf(p).map(userLine).filter((x): x is string => !!x)
  const asUser = userParts.length ? userParts.join(' ') : lines.one(undefined, neutral.as_user ?? '')
  const escapes = escapeLines(ix, p)
  if (escapes === undefined) return { flag: 'hard-control-without-escape', problem: 'a hard-control part with no escape line (HC4)' }
  const targetLine = lines.next(pt(sp).as_target ?? [], 0)
  const esc: string[] = []
  for (const e of escapes.map(l => lines.clean(l))) {
    if (!lines.ok(e)) return { flag: 'name-collision', problem: `an escape line names a real thing (T-b): ${e}` }
    if (e !== targetLine && !esc.includes(e)) esc.push(e)
  }
  const asTarget = [targetLine ?? neutral.as_target ?? '', ...esc].join(' ')
  const teammates = lines.next(team, team.length > 1 ? 1 : 0) ?? lines.one(undefined, neutral.teammates ?? '')
  const tells = lines.next(pt(sp).feedback ?? [], 0) ?? lines.one(undefined, neutral.tells ?? '')
  if (!controls.length) return { problem: 'the card has no bound input (every ability passive and no weapon)' }
  // Counterplay: the signature's first two lines, then each extra's first.
  const cp = [lines.next(counterplayOf(sp), 0), lines.next(counterplayOf(sp), 1), ...extras.map(x => lines.next(counterplayOf(x), 0))].filter((x): x is string => !!x)
  const counterplay = cp.length ? cp : [neutral.counterplay ?? '']
  // Matchup reasons: one value each.
  const why = <L extends { why: string; list: string }>(l: L): L => ({ ...l, why: lines.ok(lines.clean(l.why)) ? lines.clean(l.why) : neutral[l.list] ?? l.why })
  const whys: Matchups = { strengths: m.strengths.map(why), weaknesses: m.weaknesses.map(why), countered_by: m.countered_by.map(why), counters: m.counters.map(why) }
  return {
    text: { name: name.name, pitch, signature: { name: sn.name, effect }, team_play_hook: { hook, text: hookText }, how_it_plays: { as_user: asUser, as_target: asTarget, teammates, controls, tells } },
    counterplay,
    whys,
    trace,
  }
}

/** Inspiration: the card's patterns, and up to `max` of the signature pattern's source units, picked by the seed. */
export function inspirationOf(ix: Index, d: Draft): { patterns: string[]; source_units: string[] } {
  const p = d.parts
  const patterns = abilitiesOf(p).map(a => a.pattern as string)
  const units = sourceUnitsOf(ix.patternById.get(p.signature?.pattern ?? '') as Pattern)
  const max = templateOf(ix, 'inspiration').max ?? 3
  if (units.length <= max) return { patterns, source_units: [...units] }
  const dice = diceFor(d.seed, 'inspiration.source_units', d.attempt)
  const left = [...units.keys()]
  const chosen: number[] = []
  while (chosen.length < max) chosen.push(left.splice(dice.below(left.length), 1)[0] as number)
  return { patterns, source_units: chosen.sort((a, b) => a - b).map(i => units[i] as string) }
}
