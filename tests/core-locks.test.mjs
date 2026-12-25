// Locks, as the two review passes of 22 December 2026 settled them (docs/generator-rules.md, section 18, "Settled by the
// two review passes"). Each group is one finding of the review, with the request that showed it.
import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { loadGeneratorData } from '../scripts/lib/generator-data.mjs'
import { loadCheckData, validateCards } from '../scripts/check-cards.mjs'
import { roll } from '../src/core/roll.ts'

const data = loadGeneratorData()
const checkData = loadCheckData()
const T4 = ['infantry', 'ground-vehicle', 'low-air', 'structure']
const ALL = ['infantry', 'ground-vehicle', 'low-air', 'high-air', 'structure']
const ability = (pattern, variant, kind, cooldown = null) => ({ pattern, variant, kind, cooldown })
const weapon = (family, damage, mount, delivery, range, o = {}) => ({ family, damage, mount, delivery, range, can_target: T4, traits: [], seat: 'driver', ...o })
const VEHICLE = { class: 'vehicle' }

/** Rolls n seeds; each must give a card that passes the validator's card rules. */
function rollAll(name, n, request) {
  const cards = []
  for (let i = 0; i < n; i++) {
    const q = request(i)
    const r = roll(data, { seed: `${name}-${i}`, ...q })
    assert.ok(r.ok, `${name}-${i}: ${r.reason}`)
    cards.push(r.card)
  }
  const { problems } = validateCards(cards, checkData)
  assert.deepEqual(problems.flat(), [], name)
  return cards
}
const patternsOf = c => [c.parts.signature, ...c.parts.abilities].map(a => a.pattern)

/** Refused at once: no card, well under a second, and one sentence that matches. */
function refused(locks, says, inputs = {}) {
  const at = performance.now()
  const r = roll(data, { seed: 'refused', spice: 3, inputs, locks })
  assert.equal(r.ok, false, `not refused: ${JSON.stringify(locks)}`)
  assert.match(r.reason, says)
  assert.ok(!/\n/.test(r.reason) && performance.now() - at < 1000, `${Math.round(performance.now() - at)} ms: ${r.reason}`)
}

describe('seats follow the crew (K-c, body-aim, no secondary)', () => {
  it('four keys on two seats are judged once the crew is known', () => {
    const locks = {
      signature: ability('confuse-enemies', 'lingering-gas', 'active', 'medium'),
      abilities: [ability('resupply-allies', 'hand-off', 'channel', 'medium'), ability('rally-allies', 'rally-lane', 'ultimate', 'long')],
      secondary: weapon('tesla', 'electric', 'limited-arc', 'beam', 'medium', { seat: 'gunner' }),
    }
    for (const c of rollAll('keys', 6, () => ({ spice: 3, inputs: { class: 'walker', tier: 't3' }, locks }))) {
      assert.notEqual(c.parts.crew.model, 'solo')
      assert.equal(c.balance.keys, 4)
    }
  })

  it('a locked body-aim weapon stays on the driver seat', () => {
    const gun = weapon('machine-gun', 'kinetic', 'body-aim', 'hitscan', 'medium')
    for (const c of rollAll('body-aim-2', 15, () => ({ spice: 2, inputs: VEHICLE, locks: { secondary: gun } }))) assert.equal(c.parts.armament.secondary.seat, 'driver')
    for (const c of rollAll('body-aim-1', 15, () => ({ spice: 5, inputs: VEHICLE, locks: { primary: gun } }))) assert.equal(c.parts.armament.primary.seat, 'driver')
  })

  it('no secondary weapon by a lock means no crew with a gunner', () => {
    for (const c of rollAll('no-second', 25, () => ({ spice: 5, inputs: { class: 'vehicle', tier: 't2' }, locks: { secondary: null } }))) {
      assert.equal(c.parts.armament.secondary, null)
      assert.ok(!c.parts.crew.model.startsWith('driver-gunner'), c.seed)
    }
  })
})

describe('a lock that needs a pattern gets one, also above the spice gate', () => {
  const spice = i => 1 + (i % 5)

  it('an adaptive weapon, and conditional weapons of either kind (A10)', () => {
    const adaptive = weapon('adaptive', null, 'free-aim', null, null, { can_target: ALL })
    for (const c of rollAll('adaptive', 8, i => ({ spice: spice(i), inputs: VEHICLE, locks: { primary: adaptive } }))) assert.ok(c.parts.armament.conditional.length >= 2, c.seed)
    const when = (a, b) => [{ when: a, weapon: weapon('tesla', 'electric', 'free-aim', 'beam', 'medium') }, { when: b, weapon: weapon('cannon', 'armour-piercing', 'free-aim', 'projectile', 'medium') }]
    for (const c of rollAll('victims', 6, i => ({ spice: spice(i), inputs: { class: 'vehicle', tier: 't2' }, locks: { conditional: when('weapon:tesla', 'weapon:cannon') } }))) assert.ok(patternsOf(c).includes('leech-weapon-on-kill'), c.seed)
    for (const c of rollAll('riders', 6, i => ({ spice: spice(i), inputs: VEHICLE, locks: { conditional: when('role:engineer', 'role:anti-armour') } }))) assert.ok(patternsOf(c).includes('passenger-sets-weapon'), c.seed)
  })

  it('a resource, a second form, and passenger seats', () => {
    const uses = (id, link) => {
      const p = data.patterns.find(x => x.id === id).generator, all = data.patterns.find(x => x.id === id).variants.map(v => v.overrides ?? {})
      return [p, ...all].some(b => [...(b.implies ?? []), ...(b.requires ?? []).flat()].includes(link))
    }
    for (const c of rollAll('energy', 8, i => ({ spice: spice(i), inputs: VEHICLE, locks: { resource: 'energy' } }))) assert.ok(patternsOf(c).some(id => uses(id, 'resource:energy')), c.seed)
    const form = { via: 'transform', class: 'aircraft', mobility: { base: 'jet', handling: 'forward-only', speed: 'fast' } }
    for (const c of rollAll('form', 5, i => ({ spice: spice(i), inputs: VEHICLE, locks: { modes: [form] } }))) assert.equal(c.parts.signature.pattern, 'transform')
    const crew = { model: 'solo', solo_fallback: null, passengers: { seats: 3, kind: 'passenger-module' } }
    for (const c of rollAll('seats', 5, i => ({ spice: spice(i), inputs: VEHICLE, locks: { crew } }))) assert.deepEqual(c.parts.crew.passengers, crew.passengers)
  })

  it('a part rolled freely does not push what a lock needs above the spice gate', () => {
    // Before, a free signature or extra took the last key on these seeds, and the locked role got an ability from spice 2 or 3.
    const locks = {
      body: { plan: 'box-carrier' }, roles: { primary: 'assault', secondary: ['support', 'anti-air'] }, armour: { class: 'medium', models: ['self-repair'] },
      primary: weapon('rockets', 'explosive', 'free-aim', 'projectile', 'medium', { traits: ['damage-over-time'] }),
      secondary: weapon('autocannon', 'kinetic', 'free-aim', 'projectile', 'medium', { can_target: ALL, seat: 'gunner' }),
    }
    const roles = (primary, ...secondary) => ({ roles: { primary, secondary } })
    const REQUESTS = [
      { seed: 't6-3238-locked', inputs: { class: 'hover', role: 'assault' }, locks },
      { seed: 't6-12936-locked', inputs: { class: 'vehicle', tier: 't2' }, locks: roles('scout', 'support', 'anti-air') },
      { seed: 't6-13933-locked', inputs: { tier: 't2', role: 'scout' }, locks: roles('scout', 'support') },
      { seed: 't6-15602-locked', inputs: { class: 'infantry' }, locks: roles('assault', 'logistics') },
      ...Array.from({ length: 8 }, (_, i) => ({ seed: `gate-${i}`, inputs: { class: 'hover', role: 'assault' }, locks })),
    ]
    for (const c of rollAll('gate', REQUESTS.length, i => ({ spice: 1, ...REQUESTS[i] }))) {
      const above = [c.parts.signature, ...c.parts.abilities].filter(a => data.patterns.find(p => p.id === a.pattern).variants.find(v => v.id === a.variant).min_spice > 1)
      assert.deepEqual(above, [], c.seed)
    }
  })

  it('an ability above the gate that the card has without the locks stays: a lock on its own value changes nothing (T2)', () => {
    const REQUESTS = [
      [{ seed: 'late-infiltrator50', inputs: { role: 'infiltrator', tier: 't3', class: 'vehicle' } }, 'crew-kill-blast', c => [{ speed: c.parts.mobility.speed }, { armour: c.parts.armour }]],
      [{ seed: 'late-infiltrator59', inputs: { role: 'infiltrator', tier: 't3', class: 'hover' } }, 'crew-kill-blast', c => [{ speed: c.parts.mobility.speed }, { armour: c.parts.armour }]],
      // The seats need this variant, whatever other variant of the pattern serves the second role.
      [{ seed: 't6-6701-locked', inputs: { tier: 't2', role: 'transport' } }, 'disguised-carrier', c => [{ roles: c.parts.roles }]],
    ]
    for (const [q, variant, locksOf] of REQUESTS) {
      const [free] = rollAll('free', 1, () => ({ spice: 1, ...q }))
      assert.equal(free.parts.signature.variant, variant, 'opens above spice 1, for the role you chose')
      const locks = locksOf(free)
      for (const c of rollAll('own-value', locks.length, i => ({ spice: 1, ...q, locks: locks[i] }))) assert.deepEqual(c.parts, free.parts)
    }
  })

  it("a locked signature's needs count as chosen by you", () => {
    for (const c of rollAll('tunnel', 5, i => ({ spice: spice(i), inputs: { class: 'vehicle', tier: 't3', flavour: 'allied' }, locks: { signature: ability('carry-passengers', 'tunnel-carrier', 'passive') } }))) assert.ok(patternsOf(c).includes('burrow'), c.seed)
    rollAll('guardian', 5, i => ({ spice: spice(i), inputs: { class: 'vehicle', tier: 't3' }, locks: { signature: ability('become-invulnerable', 'linked-guardian', 'ultimate', 'per-life') } }))
  })

  it('a locked ability that implies a unique unit rolls below the spice gate of unique (G5)', () => {
    const { variants, generator } = data.patterns.find(p => p.id === 'lose-match-on-death')
    const list = variants.map(v => ability('lose-match-on-death', v.id, (v.overrides?.kinds ?? generator.kinds)[0]))
    for (const c of rollAll('leader', list.length * 3, i => ({ spice: 1 + (i % 3), inputs: { tier: 't3' }, locks: { signature: list[i % list.length] }, switches: ['leader'] }))) assert.equal(c.parts.availability, 'unique', c.seed)
  })

  it('a locked extra that implies a pattern gets it as the signature', () => {
    const abilities = [ability('carry-passengers', 'tunnel-carrier', 'passive')]
    for (const inputs of [{ class: 'vehicle', tier: 't2' }, { class: 'vehicle', tier: 't3' }, { class: 'walker', tier: 't2' }, { class: 'hover', tier: 't3' }]) {
      const [c] = rollAll(`tunnel-${inputs.class}-${inputs.tier}`, 1, () => ({ spice: 5, inputs, locks: { abilities } }))
      assert.equal(c.parts.signature.pattern, 'burrow')
    }
  })
})

describe('a lock that cannot be used is refused at once, with its reason', () => {
  it('a lock in another shape, or with an unknown term', () => {
    refused({ armour: 'heavy' }, /lock on armour must be an object with class and models, not 'heavy'/)
    refused({ mobility: 'tracks' }, /lock on mobility must be an object/)
    refused({ primary: 'cannon' }, /lock on primary must be an object/)
    refused({ signature: null }, /lock on signature must be an object/)
    refused({ abilities: 'dash' }, /lock on abilities must be a list/)
    refused({ on_death: 'wreck' }, /lock on on_death must be a list/)
    refused({ name: 5 }, /lock on name must be a text/)
    refused({ crew: { model: 'driver-gunner', solo_fallback: 'nope', passengers: null } }, /'nope' is not a term of solo-fallback/)
  })

  it('a locked part that breaks a hard rule', () => {
    refused({ armour: { class: 'medium', models: [] } }, /0 armour models.*C1/)
    refused({ armour: { class: 'medium', models: ['directional', 'directional'] } }, /directional twice/)
    refused({ mobility: { base: 'tracks', handling: 'drift', traits: [] } }, /handling of tracks is pivot, not drift \(G10\)/)
    const cannon = o => ({ primary: weapon('cannon', 'armour-piercing', 'free-aim', 'projectile', 'medium', o) })
    refused(cannon({ traits: ['splash', 'splash'] }), /splash/)
    refused(cannon({ traits: ['stun'] }), /stun trait is never on a card weapon \(HC1\)/)
    refused(cannon({ damage: 'toxic' }), /not toxic \(G12\)/)
    refused(cannon({ range: null }), /range of a cannon is medium, not none/)
    refused(cannon({ can_target: ['low-air'] }), /G12/)
    refused(cannon({ can_target: [] }), /G12/)
    refused({ signature: ability('cloak', 'cloak-on-key', 'passive') }, /cannot be passive/)
  })

  it('locks that exclude each other', () => {
    const dash = ability('dash', 'sprint', 'active', 'short')
    refused({ on_death: ['respawn', 'wreck'] }, /never go together \(C3\)/)
    refused({ roles: { primary: 'siege', secondary: ['siege'] } }, /role siege twice/)
    refused({ abilities: [dash, dash] }, /ability dash twice/)
    refused({ abilities: [ability('transform', 'ground-and-air', 'active', 'short')] }, /can only be the signature/)
    refused({ primary: null, roles: { primary: 'raider', secondary: [] } }, /may be unarmed, not raider/)
    refused({ roles: { primary: 'assault', secondary: [] }, armour: { class: 'light', models: ['self-repair'] } }, /assault needs armour-class.*lock on armour/)
    refused({ body: { plan: 'disc' }, mobility: { base: 'tracks', handling: 'pivot', traits: [] } }, /disc/, VEHICLE)
    refused({ crew: { model: 'squad', solo_fallback: null, passengers: null }, size: 'large' }, /squad/)
  })
})

describe('parts without a lock', () => {
  it('G5: a chosen role takes a tool at the gate before a weapon above it', () => {
    // At spice 1 the repair tool stands above the gate, and an ability that serves a support unit does not.
    const weapons = c => [c.parts.armament.primary?.family, c.parts.armament.secondary?.family]
    for (const c of rollAll('su', 40, i => ({ spice: 1, inputs: { class: ['hover', 'vehicle', 'aircraft', 'infantry'][i % 4], tier: 't1', role: 'support' } }))) assert.ok(!weapons(c).includes('repair-tool'), c.seed)
    // No such ability fits a tier 1 walker: there the tool above the gate is right.
    for (const c of rollAll('su-walker', 6, () => ({ spice: 1, inputs: { class: 'walker', tier: 't1', role: 'support' } }))) assert.ok(weapons(c).includes('repair-tool') || patternsOf(c).some(p => ['repair-allies', 'resupply-allies'].includes(p)), c.seed)
  })

  it('G2: crew casualties also come with a solo crew that has passengers', () => {
    const signature = ability('carry-passengers', 'armoured-carrier', 'passive')
    const crews = new Set()
    for (let i = 0; i < 400 && !crews.has('solo'); i++) {
      const r = roll(data, { seed: `cc${i}`, spice: 4, inputs: { class: 'vehicle', tier: 't2' }, locks: { signature } })
      assert.ok(r.ok, r.reason)
      if (r.card.parts.armour.models.includes('crew-casualties')) crews.add(r.card.parts.crew.model)
    }
    assert.ok(crews.has('solo'), [...crews].join())
  })

  it("S4: the off-flavour flag also reads the second form's weapon", () => {
    const avoided = new Set(data.vocab['faction-flavours'].terms.find(t => t.id === 'allied').avoided['weapon-families'])
    const locks = { signature: ability('transform', 'ground-and-air', 'toggle', 'short') }
    let seen = 0
    for (let i = 0; i < 150 && seen < 3; i++) {
      const r = roll(data, { seed: `form-${i}`, spice: 5, inputs: { flavour: 'allied' }, locks })
      assert.ok(r.ok, r.reason)
      if (!r.card.parts.modes.some(m => (m.armament ?? []).some(w => avoided.has(w.family)))) continue
      seen++
      assert.ok(r.card.balance.flags.includes('off-flavour'), r.card.seed)
    }
    assert.ok(seen > 0, 'a second form with an avoided weapon was rolled')
  })
})

describe('a valid lock stays valid', () => {
  it("one to six of a card's own parts, locked on a new seed", () => {
    const partOf = {
      class: p => p.class, tier: p => p.tier, flavour: p => p.flavour, roles: p => p.roles, speed: p => p.mobility.speed, size: p => p.body.size,
      mobility: p => ({ base: p.mobility.base, handling: p.mobility.handling, traits: p.mobility.traits }), body: p => ({ plan: p.body.plan }),
      primary: p => p.armament.primary, secondary: p => p.armament.secondary, conditional: p => p.armament.conditional, armour: p => p.armour, sensors: p => p.sensors,
      crew: p => p.crew, signature: p => p.signature, abilities: p => p.abilities, modes: p => p.modes, resource: p => p.resource, on_death: p => p.on_death,
    }
    const names = Object.keys(partOf)
    const cards = []
    for (let i = 0; i < 160; i++) {
      const own = roll(data, { seed: `own-${i}`, spice: 1 + (i % 5) })
      assert.ok(own.ok, own.reason)
      const chosen = names.filter((_, k) => (i * 7 + k * 5) % names.length < 1 + (i % 6))
      const locks = structuredClone(Object.fromEntries(chosen.map(n => [n, partOf[n](own.card.parts)])))
      const r = roll(data, { seed: `again-${i}`, spice: 1 + (i % 5), locks })
      assert.ok(r.ok, `own-${i} with ${chosen}: ${r.reason}`)
      // A seat follows the crew and the number of bodies too, so they are not compared.
      const bare = x => JSON.parse(JSON.stringify(x, (k, v) => (k === 'seat' || k === 'count' ? undefined : v)) ?? 'null')
      for (const n of chosen) assert.deepEqual(bare(partOf[n](r.card.parts)), bare(locks[n]), `own-${i}: ${n}`)
      cards.push(r.card)
    }
    assert.deepEqual(validateCards(cards, checkData).problems.flat(), [])
  })
})
