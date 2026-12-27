// The rulings of the first cross-check (section 18, "Settled by the first cross-check"): the text check's possessives
// and example name parts, the controls of an ability on the movement key, nature, the cap of abilities (A6), a chosen
// role's tool (G13 with G5), conditional weapons in counters (N4), escape lines of a second form's weapon (HC7), the
// signature's word, the pitch's cut, and the readable card's extras and controls. And T-c: a line fits its card.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { loadCheckData, shownLine } from '../scripts/check-cards.mjs'
import { loadGeneratorData } from '../scripts/lib/generator-data.mjs'
import { renderCard } from '../scripts/lib/render-card.mjs'
import { indexOf } from '../src/core/data.ts'
import { summaryFor, userLineFor, withoutNotes } from '../src/core/fit.ts'
import { realNameIn, realNameInLine } from '../src/core/names.ts'
import { roll } from '../src/core/roll.ts'
import { cutAtWord } from '../src/core/text.ts'

const data = loadGeneratorData()
const ix = indexOf(data)
const check = loadCheckData()
const pat = id => data.patterns.find(p => p.id === id)
const cards = []
for (let i = 0; i < 500; i++) {
  const r = roll(data, { seed: `fix-${i}`, spice: 1 + (i % 5) })
  if (r.ok) cards.push(r.card)
}

/** Every distinct pattern line a card can show: summaries, the four matchup lists' reasons (base blocks and overrides),
 *  as_user, as_target, teammates, feedback and counterplay. */
function patternLines() {
  const lines = new Set()
  for (const p of data.patterns) {
    if (!p.generator) continue
    for (const v of p.variants) lines.add(v.summary)
    for (const b of [p.generator, ...p.variants.map(v => v.overrides ?? {})]) for (const k of ['adds_strengths', 'adds_weaknesses', 'counters', 'countered_by']) for (const r of b[k] ?? []) lines.add(r.why)
    for (const k of ['as_user', 'as_target', 'teammates', 'feedback']) for (const l of p.player_translation?.[k] ?? []) lines.add(l)
    for (const l of p.counterplay ?? []) lines.add(l)
  }
  return [...lines]
}

describe('T-c: a line goes on a card only when it fits the card', () => {
  const vehicle = { class: 'vehicle', tier: 't2', mobility: { speed: 'medium' }, armour: { class: 'medium' }, armament: { primary: { family: 'cannon' } } }
  const user = (id, start, c) => userLineFor(ix, pat(id).player_translation.as_user.find(l => l.startsWith(start)), { parts: vehicle, band: 'high', kind: 'active', input: 'R', ...c })

  it('the notes about a source are left out: a bracketed part that names a real thing, and that a reason was reasoned', () => {
    const beam = 'Hold a beam on one ally to restore its health; it overheats with use (Battlefield repair tool).'
    assert.notEqual(realNameIn(ix, beam), undefined)
    const shown = [
      [beam, 'Hold a beam on one ally to restore its health; it overheats with use.'],
      ['Reasoned: the shooter is busy in one direction.', 'The shooter is busy in one direction.'],
      ['It can\'t step off in time (reasoned from the crush on landing).', 'It can\'t step off in time.'],
      ['It is a reasoned guess (with a bracket).', 'It is a reasoned guess (with a bracket).'],
    ]
    for (const [line, reads] of shown) {
      assert.equal(withoutNotes(ix, line), reads)
      assert.equal(shownLine(check, line), reads, 'the checker')
    }
    assert.equal(withoutNotes(ix, 'Two to four fliers (more at the top tier) spread out.'), 'Two to four fliers (more at the top tier) spread out.')
    const lines = patternLines().map(l => withoutNotes(ix, l))
    assert.deepEqual(lines.filter(l => / [,.;:]|  |\(\s*\)/.test(l)), [], 'no gap is left behind')
  })

  it('a line that tells of a key needs an ability on a key, and names the key the card uses', () => {
    assert.match(user('disguise', 'Press the key'), /^Press R to take on/)
    assert.equal(user('disguise', 'Press the key', { kind: 'passive', input: undefined }), undefined)
    assert.match(user('dash', 'Press the key', { input: 'Shift' }), /^Press Shift to surge/)
    assert.equal(userLineFor(ix, 'You duck behind cover and press the key.', { parts: vehicle, band: 'high', kind: 'triggered', input: undefined }), undefined, '"the key"')
    assert.equal(userLineFor(ix, 'Hold Space to charge.', { parts: vehicle, band: 'high', kind: 'active', input: 'Shift' }), 'Hold Shift to charge.', 'a key by its letter')
    assert.equal(user('dampen-missile-fire', 'Go where', { kind: 'deploy' }), undefined, '"no key" on a key')
    assert.ok(user('dampen-missile-fire', 'Go where', { kind: 'passive', input: undefined }))
    assert.match(user('carry-passengers', 'Teammates load', { kind: 'passive', input: undefined }), /with E/, 'a key every unit has')
  })

  it('a sentence that says what unit you buy needs a card its words fit', () => {
    const cheap = { band: 'low', parts: { ...vehicle, mobility: { speed: 'very-fast' } } }
    assert.equal(user('passenger-sets-weapon', 'As the driver', { kind: 'passive', input: undefined }), undefined)
    assert.ok(user('passenger-sets-weapon', 'As the driver', { ...cheap, kind: 'passive', input: undefined }))
    assert.equal(user('passenger-sets-weapon', 'As the driver', { ...cheap, band: 'medium', kind: 'passive', input: undefined }), undefined, 'cheap')
    const fits = (line, parts) => userLineFor(ix, line, { parts, band: 'high', kind: 'passive', input: undefined }) !== undefined
    assert.ok(fits('You buy a unit that is better than its tier, such as a cheap hover tank.', vehicle), 'the words after "such as" are examples')
    assert.ok(fits('You buy a T2 or T3 unit.', vehicle), 'T2 or T3 on a T2 card')
    assert.ok(!fits('You buy a T2 or T3 unit.', { ...vehicle, tier: 't1' }))
    // Seats for riders, not the seats the unit is driven and fired from.
    const crew = { model: 'driver-gunner' }, seats = 'You buy a carrier with two to four seats.'
    assert.ok(!fits(seats, { ...vehicle, crew }), 'no seats for passengers')
    assert.ok(fits(seats, { ...vehicle, crew: { ...crew, passengers: { seats: 3, kind: 'passenger-cargo' } } }))
  })

  it('the three sample cards Mustafa asked about read right', () => {
    // Icefall A5, Lucent E6 and Hare Current (research/generator/open-decisions.md). What a seed rolls changes with every
    // new pattern, so each card is asked for by the signature that its text went wrong on.
    const [icefall, lucent, hare] = [
      ['t1', 'allied', { pattern: 'repair-allies', variant: 'repair-beam', kind: 'channel', cooldown: 'medium' }],
      ['t3', 'allied', { pattern: 'passenger-sets-weapon', variant: 'class-swap', kind: 'passive', cooldown: null }],
      ['t3', 'empire', { pattern: 'disguise', variant: 'look-like-their-own', kind: 'passive', cooldown: null }],
    ].map(([tier, flavour, signature]) => {
      const r = roll(data, { seed: `sample-${signature.pattern}`, spice: 3, inputs: { flavour, tier }, locks: { signature } })
      assert.ok(r.ok, r.reason)
      return r.card.text
    })
    assert.match(icefall.signature.effect, /^Hold a beam or tool on one ally/)
    assert.doesNotMatch(lucent.how_it_plays.as_user, /cheap, fast chassis/)
    assert.doesNotMatch(hare.how_it_plays.as_user, /[Pp]ress Q/, 'its disguise is always on')
  })

  it('no rolled card tells of a key it does not have, and none falls back to the neutral line', () => {
    const usesKey = Object.fromEntries(data.vocab['ability-kinds'].terms.map(t => [t.id, t.uses_key]))
    for (const c of cards) {
      const u = c.text.how_it_plays.as_user
      const keys = new Set(c.text.how_it_plays.controls.map(x => x.input))
      for (const m of u.matchAll(/\b(?:press|hold|tap) (Q|R|Shift|Space|LMB)\b/gi)) assert.ok(keys.has(m[1]), `${c.seed}: ${m[0]}`)
      if (![c.parts.signature, ...c.parts.abilities].some(a => usesKey[a.kind])) assert.doesNotMatch(u, /\bthe key\b|\b[Pp]ress [QS]/, c.seed)
      assert.notEqual(u, data.texts.neutral.as_user, c.seed)
      assert.notEqual(c.text.signature.effect, data.texts.neutral.signature_effect, c.seed)
    }
  })
})

describe('the text check (T-b) as settled', () => {
  // The separate checker (scripts/check-cards.mjs) has its own reading of the same rules. Both must read every pattern
  // line a card can show alike; how many lines name a real thing changes with every new unit and pattern.
  const lines = patternLines()
  const { leaks } = check.textCheck
  const apart = (a, b) => lines.filter(l => a(l) !== b(l)).map(l => `module ${a(l)}, checker ${b(l)}: ${l}`)

  it('the module and the checker find a real name in the same lines: by the lists, and in short form', () => {
    assert.ok(lines.length > 2000, `${lines.length} lines`)
    assert.deepEqual(apart(l => realNameIn(ix, l) !== undefined, l => leaks(l, { listsOnly: true }).length > 0), [])
    assert.deepEqual(apart(l => realNameInLine(ix, l) !== undefined, l => leaks(l).length > 0), [])
    const named = lines.filter(l => realNameIn(ix, l) !== undefined), short = lines.filter(l => realNameInLine(ix, l) !== undefined)
    assert.ok(named.length > 100, `${named.length} lines name a real thing`)
    assert.deepEqual(named.filter(l => !short.includes(l)), [], 'the short form only adds lines')
    assert.ok(short.length > named.length)
  })

  it('the module and the checker leave out the same bracketed parts', () => {
    assert.deepEqual(apart(l => withoutNotes(ix, l), l => shownLine(check, l)), [])
    assert.ok(lines.some(l => withoutNotes(ix, l) !== l))
  })

  it('a name no list holds is found by its capital in the middle of a sentence', () => {
    const yamato = pat('fire-power-shot').generator.counters.find(r => r.why.includes('Yamato blast')).why
    assert.equal(realNameIn(ix, yamato), undefined)
    assert.equal(realNameInLine(ix, yamato), 'Yamato')
    assert.equal(realNameInLine(ix, 'Press Q or hold Space; the EMP and the HUD stay on at T2.'), undefined)
  })

  it("the two lines of the second cross-check fail: an example game's short form, and a name after a colon", () => {
    const ghosts = pat('cloak').generator.counters.find(r => r.why.includes('cloaked Ghosts and Banshees')).why
    const battlefield = pat('heal-self').counterplay.find(l => l.startsWith('Follow up after an emergency fix'))
    assert.equal(realNameIn(ix, ghosts), 'Ghosts')
    assert.equal(realNameIn(ix, battlefield), 'Battlefield')
  })

  it('the fifteen lines of the cross-check fail: possessives and the parts of an example name', () => {
    const block = id => pat(id).generator
    const variant = (id, v) => pat(id).variants.find(x => x.id === v)
    const why = (rels, has) => rels.find(r => r.why.includes(has))?.why
    const lines = [
      ['block-abilities counterplay', pat('block-abilities').counterplay.find(l => l.startsWith('Shoot the device or the caster'))],
      ['build-linked-exits countered_by', why(block('build-linked-exits').countered_by, "Generals'")],
      ['fire-power-shot/marked-lock summary', variant('fire-power-shot', 'marked-lock').summary],
      ['freeze-and-shatter as_user', pat('freeze-and-shatter').player_translation.as_user.find(l => l.includes("Cryocopter's"))],
      ['freeze-and-shatter counterplay', pat('freeze-and-shatter').counterplay.find(l => l.includes("Overwatch's"))],
      ['a unit in brackets with its ability', 'Some waves are free (Swarm Host Locusts), and others cost money each time.'],
      ['launch-drones as_user', pat('launch-drones').player_translation.as_user.find(l => l.startsWith('There is no key: you buy one drone'))],
      ['launch-drones teammates', pat('launch-drones').player_translation.teammates.find(l => l.includes('Defender'))],
      ['overclock-self counterplay', pat('overclock-self').counterplay.find(l => l.includes('Void Ray'))],
      ['produce-unit-in-field countered_by', why(block('produce-unit-in-field').countered_by, 'Fatboy')],
      ['produce-unit-in-field counterplay', pat('produce-unit-in-field').counterplay.find(l => l.includes('Fatboy'))],
      ['produce-unit-in-field/lay-an-egg countered_by', why(variant('produce-unit-in-field', 'lay-an-egg').overrides.countered_by, 'Megalith')],
      ['rage-when-wounded countered_by', why(block('rage-when-wounded').countered_by, 'Lech Kos')],
      ['rage-when-wounded counterplay', pat('rage-when-wounded').counterplay.find(l => l.includes('Lech Kos'))],
      ['retaliate-on-hit as_user', pat('retaliate-on-hit').player_translation.as_user.find(l => l.includes("Thunderhead's"))],
    ]
    for (const [where, line] of lines) {
      assert.ok(typeof line === 'string', `${where}: line not found`)
      assert.notEqual(realNameIn(ix, line), undefined, `${where}: ${line}`)
    }
  })
})

describe('the parts and text rulings', () => {
  it('controls: an ability on the movement key is named as on any other key; a trait without one keeps its label', () => {
    let space = 0
    for (const c of cards) {
      const names = [c.text.signature.name, ...c.parts.abilities.map(a => pat(a.pattern).name)]
      const traits = data.vocab['mobility-traits'].terms.filter(t => t.uses_key).map(t => t.label)
      for (const x of c.text.how_it_plays.controls.filter(x => x.input === data.rules.layout.key_bound_movement)) {
        space++
        assert.ok(names.includes(x.action) || traits.includes(x.action), `${c.seed}: ${x.action}`)
      }
    }
    assert.ok(space > 5, `${space} movement keys`)
  })

  it('nature: the first entry whose condition holds; a creature-bodied walker is organic', () => {
    for (let i = 0; i < 3; i++) {
      const r = roll(data, { seed: `beast-${i}`, spice: 5, inputs: { class: 'walker' }, locks: { body: { plan: 'beast' } } })
      assert.ok(r.ok, r.reason)
      assert.equal(r.card.parts.nature, 'organic')
    }
    for (const c of cards) {
      const p = c.parts
      const first = data.rules.defaults.nature.find(e => {
        const t = data.vocab.nature.terms.find(x => x.id === e.nature)
        if (t.classes && !t.classes.includes(p.class)) return false
        if (!e.when) return true
        const [k, v] = e.when.split(':')
        return (k === 'body' && p.body.plan === v) || (k === 'crew' && p.crew.model === v) || (k === 'class' && p.class === v)
      })
      assert.equal(p.nature, first.nature, `${c.seed}: ${p.class} ${p.body.plan} ${p.crew.model}`)
    }
  })

  it('A6: no card holds more abilities than its tier allows, needed extras included (seed t3-208)', () => {
    const cap = tier => data.rules.counts.abilities[tier].length - 1
    const r = roll(data, { seed: 't3-208', spice: 3, inputs: { flavour: 'empire', role: 'disabler' } })
    assert.ok(r.ok, r.reason)
    for (const c of [r.card, ...cards]) assert.ok(1 + c.parts.abilities.length <= cap(c.parts.tier), `${c.seed}: ${1 + c.parts.abilities.length} on ${c.parts.tier}`)
  })

  it("G13 with G5: a chosen role's tool above the gate is the signature when one fits (seed t3-270)", () => {
    const r = roll(data, { seed: 't3-270', spice: 1, inputs: { tier: 't3', flavour: 'soviet', role: 'transport' } })
    assert.ok(r.ok, r.reason)
    const sig = pat(r.card.parts.signature.pattern)
    const block = { ...sig.generator, ...(sig.variants.find(v => v.id === r.card.parts.signature.variant)?.overrides ?? {}) }
    const seats = [...(block.implies ?? []), ...(block.requires ?? []).flat()].some(l => /^passengers:(>=)?[1-9]/.test(l))
    assert.ok(seats, `${sig.id} brings no passenger seats`)
  })

  it('N4: the conditional weapons count in counters, at the place of their adaptive weapon', () => {
    // No extra ability, so the list has room for the weapons' links after the signature's.
    const sig = pat('passenger-sets-weapon'), max = data.rules.defaults.matchup_lists.max
    const signature = { pattern: sig.id, variant: sig.variants[0].id, kind: sig.generator.kinds[0], cooldown: null }
    let shown = 0
    for (let i = 0; i < 6; i++) {
      const r = roll(data, { seed: `n4-adaptive-${i}`, spice: 5, inputs: { class: 'vehicle', tier: 't1' }, locks: { signature, abilities: [] } })
      assert.ok(r.ok, r.reason)
      const { conditional, secondary } = r.card.parts.armament
      const own = sig.generator.counters.map(x => x.ref)
      const strong = [...conditional.map(c => c.weapon), secondary].flatMap(w => data.vocab['damage-types'].terms.find(t => t.id === w?.damage)?.strong_vs ?? [])
      assert.deepEqual(r.card.matchups.counters.map(x => x.ref), [...new Set([...own, ...strong])].slice(0, max), r.card.seed)
      if (own.length < max && conditional.some(c => data.vocab['damage-types'].terms.find(t => t.id === c.weapon.damage)?.strong_vs?.length)) shown++
    }
    assert.ok(shown >= 3, `${shown} cards show a conditional weapon's link`)
  })

  it("HC7: a second form's cryo, emp, psionic or magnetic weapon owes its escape line", () => {
    let seen = 0
    for (let i = 0; i < 400 && seen < 3; i++) {
      const r = roll(data, { seed: `hc7-${i}`, spice: 5, inputs: { tier: 't3' }, locks: { signature: { pattern: 'transform', variant: pat('transform').variants[i % 6].id, kind: 'active', cooldown: 'medium' } } })
      if (!r.ok) continue
      const w = r.card.parts.modes[0]?.armament?.[0]
      if (!w || !data.rules.hard_control.weapon_families.families.includes(w.family)) continue
      seen++
      assert.ok(r.card.text.how_it_plays.as_target.includes(data.texts.escapes[w.family]), `${r.card.seed}: ${w.family}`)
    }
    assert.ok(seen > 0, 'no second form with such a weapon came up')
  })

  it("names: the signature's word is never a word of the card's working name", () => {
    for (const c of cards) {
      const words = new Set(c.text.name.split(/[^\p{L}\p{N}]+/u).filter(Boolean))
      assert.ok(!words.has(c.text.signature.name.split(' ')[0]), `${c.text.name} / ${c.text.signature.name}`)
    }
  })

  it('the pitch: a cut goes back to the last comma, semicolon, colon or bracket, never into the opening, keeping half the length', () => {
    const long = 'A medium Empire hovercraft: Each mine can be set to go off by itself or only on your order, so it can wait for the best target (the tank, not the scout in front of it).'
    assert.equal(cutAtWord(long, 160, 28), 'A medium Empire hovercraft: Each mine can be set to go off by itself or only on your order, so it can wait for the best target')
    assert.equal(cutAtWord('A short pitch, untouched.', 160), 'A short pitch, untouched.')
    const opening = 'A large Empire aircraft: '
    const noMark = `${opening}Nothing in this sentence has a comma so the whole thing just keeps on going and going past the limit of the pitch until it is cut somewhere near the end`
    const cut = cutAtWord(noMark, 160, opening.length)
    assert.ok(cut.length > 80 && cut.length <= 160 && noMark.startsWith(cut), cut)
    for (const c of cards) {
      assert.ok(c.text.pitch.length <= 160 && !/[,;:([]$/.test(c.text.pitch), c.text.pitch)
      // Never only the opening: the summary's words stay (the cut-back keeps at least half the length).
      assert.ok(c.text.pitch.length > c.text.pitch.indexOf(':') + 2, c.text.pitch)
    }
  })

  it('N4: a damage link the nature is immune to is dropped wherever it comes from (seed t3-1624)', () => {
    const r = roll(data, { seed: 't3-1624', spice: 5, inputs: { class: 'infantry', role: 'engineer' } })
    assert.ok(r.ok, r.reason)
    for (const c of [r.card, ...cards]) {
      for (const x of c.matchups.countered_by.filter(x => x.ref.startsWith('damage:'))) {
        const t = data.vocab['damage-types'].terms.find(d => d.id === x.ref.slice(7))
        assert.ok(!(t.immune ?? []).includes(`nature:${c.parts.nature}`), `${c.seed}: ${x.ref} on a ${c.parts.nature} card`)
      }
    }
  })

  it("HC4: a second form's weapon with a latch delivery owes the shake-off line", () => {
    const sig = pat('transform'), v = sig.variants.find(x => x.id === 'fast-and-tough') // a vehicle and a walker: neither flies
    const signature = { pattern: sig.id, variant: v.id, kind: (v.overrides?.kinds ?? sig.generator.kinds)[0], cooldown: 'short' }
    const mine = { family: 'explosives', damage: 'explosive', mount: 'free-aim', delivery: 'attach', range: 'short', can_target: ['infantry', 'ground-vehicle', 'low-air', 'structure'], traits: [], seat: 'driver' }
    const form = armament => [{ via: sig.id, class: 'walker', mobility: { base: 'legs-biped', handling: 'pivot', speed: 'medium' }, armament }]
    const latch = data.texts.escapes.latch
    let compared = 0
    for (let i = 0; i < 12; i++) {
      const make = armament => roll(data, { seed: `latch-${i}`, spice: 5, inputs: { class: 'vehicle', tier: 't3' }, locks: { signature, abilities: [], modes: form(armament) } })
      const r = make([mine])
      assert.ok(r.ok, r.reason)
      assert.equal(r.card.parts.modes[0].armament[0].delivery, 'attach')
      assert.ok(r.card.text.how_it_plays.as_target.includes(latch), r.card.seed)
      // and it owes nothing without that weapon, unless another weapon of the card latches on
      const without = make([])
      if (!without.ok || [without.card.parts.armament.primary, without.card.parts.armament.secondary].some(w => w?.delivery === 'attach')) continue
      compared++
      assert.ok(!without.card.text.how_it_plays.as_target.includes(latch), without.card.seed)
    }
    assert.ok(compared >= 8, `${compared} compared`)
  })

  it("G5, G16: nothing above the spice gate on the generator's own roll; a gunner's crew only when the gunner can be armed within it (seed t3-5883)", () => {
    for (let i = 0; i < 150; i++) {
      const r = roll(data, { seed: `own-${i}`, spice: 1 + (i % 2) })
      if (r.ok) assert.deepEqual(r.trace.filter(e => e.aboveGate).map(e => e.field), [], r.card.seed)
    }
    const r = roll(data, { seed: 't3-5883', spice: 1, inputs: { class: 'aircraft', flavour: 'allied', role: 'anti-infantry' } })
    assert.ok(r.ok, r.reason)
    const rare = new Set(data.vocab['aim-models'].terms.filter(t => t.rarity !== 'common').map(t => t.id))
    for (const w of [r.card.parts.armament.primary, r.card.parts.armament.secondary].filter(Boolean)) assert.ok(!rare.has(w.mount), w.mount)
  })

  it('the readable card: each extra shows what it does when its summary passes the text check; controls by seat', () => {
    let grouped = 0
    for (const c of cards.slice(0, 120)) {
      const text = renderCard(c, data)
      for (const a of c.parts.abilities) {
        const summary = pat(a.pattern).variants.find(v => v.id === a.variant).summary
        // The card writes the ability's own key where the summary says 'a key' (summaryFor).
        const shown = summaryFor(ix, summary, c.text.how_it_plays.controls.find(x => x.action === pat(a.pattern).name)?.input)
        if (realNameIn(ix, summary) === undefined) assert.ok(shown !== undefined && text.includes(shown), `${c.seed}: ${a.pattern}`)
        else assert.ok(!text.includes(summary))
      }
      const seats = new Set(c.text.how_it_plays.controls.map(x => x.seat))
      if (seats.size > 1) {
        grouped++
        assert.match(text, / · /)
      }
    }
    assert.ok(grouped > 0)
  })
})
