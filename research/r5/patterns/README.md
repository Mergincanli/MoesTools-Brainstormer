# R5 patterns

This is the record of the pattern phase for batch R5 (runbook, section 5).

## TL;DR

- 12 pattern files were written. This batch added 11 of the ids; `sap-enemy-fire` had its id from the prep of batch R2. There were 13 planned ids. The merge pass dropped one, `pay-for-each-shot`.
- Four groups did the work. Each had a writer, then a skeptic of the other model family, then a fix round.
- The skeptics confirmed 98 corrections. All are applied.
- The generator, the workshop and the top 30 know the 12 patterns now.
- 16 pairs with other patterns look alike. Whether a card may hold both is Mustafa's to say, so no pair is on the list yet (below).
- [result.json](result.json) holds each group's report, verdicts and fixes. [The rule problems](../rule-problems.md) that the batch found are a list of their own.

## The patterns

| Pattern | Category | Linked by | Variants | Examples (RTS + shooter) | Confidence | On cards |
|---|---|---|---|---|---|---|
| `rise-again` | defence | living-saint, sky-lord | 4 | 2 + 2 | high | uncommon, T2 |
| `unleash-on-death` | summon | loyalist, ythotha | 5 | 2 + 1 | high | uncommon, T2 |
| `live-on-a-clock` | defence | bloodthirster, mercy | 4 | 2 + 1 | high | uncommon, T2 |
| `feed-to-grow` | progression | kroot-carnivores | 5 | 2 + 2 | high | uncommon, T1 |
| `raise-from-remains` | summon | tomb-spyder, the-founder | 4 | 3 + 1 | high | uncommon, T2 |
| `expose-core` | defence | habitat-walker | 5 | 3 + 1 | medium | rare, T2 |
| `phase-through-walls` | mobility | phase-tank | 5 | 4 + 1 | medium | rare, T2 |
| `chain-leap` | mobility | harlequin | 5 | 3 + 1 | high | rare, T2 |
| `crush-to-reload` | conversion | orlok-the-eternal | 5 | 2 + 3 | high | rare, T2 |
| `borrow-enemy-sight` | support | seer | 4 | 3 + 1 | medium | rare, T2 |
| `call-ceasefire` | control | queen-altea | 5 | 1 + 1 | medium | rare, T2 |
| `sap-enemy-fire` | control | librarian, methane-wagon | 5 | 3 + 1 | high | uncommon, T1 |

## What the integrator settled

- **`unleash-on-death`** moves from defence to summon. What comes loose acts on its own, and the list of categories puts summon before defence. Its summary, and those of `rise-again` and `call-ceasefire`, are a little wider now, because their twists are.
- **The Methane Wagon** (Halo Wars 2) links `sap-enemy-fire` too. Its cloud weakens the enemies inside it, and the wagon carried a note that asked for such a pattern. The note is gone, and the two links are left out of what its checker saw.
- **Two entries went onto the hard-control list** (`data/generator/rules.json`), both with a stated way out: the armed pulse of `unleash-on-death` and the wild dance of `chain-leap`. The list had 61 variants then; with batch R2 it has 66.
- **Two new patterns were in the top 30 when this phase ended:** `crush-to-reload` at place 19 and `live-on-a-clock` at 30. With the patterns of batch R2 in, `crush-to-reload` is at place 20 and `live-on-a-clock` is no longer on the list. The integrator wrote the paragraph for `live-on-a-clock`, because no group had one.
- **The Phase Tank** has both `phase-through-walls` and `become-invulnerable`. While it is phased nothing can hurt it, and that is a job of its own.
- **An example's name changed its form.** "Breach: Fault Line" made the name check read the plain word Breach as a real name, and one of the generator's naming words is Breach. One card in a hundred was rolled twice for it. The example is called "Breach's Fault Line" now, and the approved name words stay as they are.
- **A fault in the generator came to light and is fixed.** In a remix, an ability from a source could not bring what it needs when that stood above the spice. So at spice 1 a flier with "Spend a life for allies" got the wild version, not the mildest. It was there before this batch: 354 of 372 such cards had it. `src/core/abilities.ts` follows rule RM3 now, and `tests/remix.test.mjs` watches it.
- **`crush-to-reload` is a conversion.** It was filed under weapon behaviour. The sample check found that the order of the categories puts conversion first, because the gun lives on what the unit grinds up. `raise-from-remains` stays a summon, although conversion is its second category: what it raises can also be your own dead, and then no strength of the enemy becomes yours. The library is not of one mind here ([rule problem 281](../rule-problems.md)).

## Pairs that look alike

A card should not hold the same play twice. `same_mechanic` in `data/generator/rules.json` is the list of pairs that never share a card. The writers and skeptics proposed the first 13. The final review added number 14, and the check after batch R2 came in added 15 and 16. **Mustafa said yes to all 16** on 27 December 2026 ("Yes, all 16", on a decision card), so they are in the list, with the notes R5-01 to R5-16. All are "repeat": two abilities that stay apart, but not on one card. A pair counts only for the versions named in it.

| # | New | Other | Why |
|---|---|---|---|
| 1 | Raise from remains (Raise them all) | Convert the fallen (Raise the latest) | Both are one press that gives you several minions made from those who died. The older one copies your own last kills wherever you are, and its minions wither. The new one uses whatever lies close, costs health and has no timer. |
| 2 | Feed to grow (Eat the fallen, Shared meal, Swell with each meal, Feed and molt) | Heal yourself (Feed on the map) | Both stop beside something on the ground and use it up to get health back. Only the first eats the fallen and raises top health. |
| 3 | Phase through walls (Ghost walk, Thrown clear, Burst out) | Become invulnerable (Phase out, Untouchable shell) | On one card both read as a few untouchable seconds without firing, used to slip away. Only the way through walls sets the ghost apart. |
| 4 | Chain leap (Wild dance, Quick chain, Armed run-up, Marked chain, Feeding dance) | Become invulnerable (Untouchable flurry) | Both carry the unit from enemy to enemy, striking by itself until nobody is left in reach. The flurry only adds full protection. |
| 5 | Borrow enemy sight (Held link, Eye to eye) | Reveal an area (Tracking reveal) | Both let the team see around chosen enemies as they move. One card would hold the same play twice, though one asks the user to stay still. |
| 6 | Borrow enemy sight (Every eye at once) | Reveal an area (Global class ping) | One rare press that shows enemies anywhere on the map. |
| 7 | Call a ceasefire (Truce around you, Truce at a spot, Held truce) | Lock in stasis (Stasis field) | Both hold friend and foe in an area out of the fight, unhurtable, for a few seconds; only whether they can move differs. |
| 8 | Sap enemy fire (Weakening curse, Dread aura) | Draw fire (Soften them all, Blunt their fire) | In both, enemies hit more softly for a while. |
| 9 | Sap enemy fire (Dread aura, Concussing blast) | Dampen missile fire (Slow all attacks) | Both make the fire of enemies close by count for less for a while. The Spanner of Command & Conquer 4 links the second one, and this answer settles that too. |
| 10 | Sap enemy fire (Concussing blast) | Leave a hazard zone (Slow field) | Both are put on a place so that enemies there shoot more slowly. |
| 11 | Sap enemy fire (Concussing blast, Weakening curse) | Lay smoke (Blinding cloud) | Both are thrown onto a gun line to make its fire count for little for a while. |
| 12 | Borrow enemy sight (Held link, Eye to eye) | Launch drones (Piloted drone) | In both the user stands still and exposed while the screen is far away, to show the team what is there. |
| 13 | Sap enemy fire (Concussing blast) | Suppress with fire (Raking burst, Rooted sweep, Single-target pin) | Both are a key that spoils the aim of the enemies it catches for a moment, so that teammates win the exchange. |
| 14 | Phase through walls (Ghost walk, Thrown clear, Burst out) | Dash (Untouchable dash) | Two keys that make you untouchable while you slip through or away. The rules already keep the dash apart from Phase out for this reason. |
| 15 | Raise from remains (Gather then raise, Raise one where it lies, Raise them all, Pile into one) | Recover a wreck (Raise a helper), from batch R2 | Both raise a fighter that follows you by itself out of what is left of a dead unit. |
| 16 | Strip effects (Cleansing aura, Friend cleanse), from batch R2 | Repair and heal allies (Repair and cleanse) | Both take harmful effects off the friends close by. Batch R2 asks this about Friend cleanse too, so one answer settles both. |

## Loose points

- **`expose-core`:** its first counterplay line (shoot off the plates, then the core) fits the twist "Hatch on the back" only loosely, because there you go round it.
- **`phase-through-walls`:** its first line for the user speaks of shooting, and only some twists let you shoot.
- **`borrow-enemy-sight`:** the build difficulty is rated without knowing how the game hides enemies in the fog. Its open question says so.
- **`rise-again` with `unleash-on-death`:** both may stand on one card. The game then has to let the release go only at the final death. (`self-destruct` and `rise-again` never share a card.)
- **`live-on-a-clock`** never shares a card with `heal-self`, `drain-health`, `feed-to-grow` or `heal-from-debuff`. Some single twists of other abilities give health back too, such as Frozen shell of `become-invulnerable` and Mend below of `burrow`. A twist cannot be barred on its own, so those can still meet it. The case is rare.
- **`rise-again`** is close to `fortify-on-death` and to the twist Timed rebirth. The line between them: it stands up where it fell, alone, with nobody's help.
- **`draw-fire`** (older) has two twists that also soften enemy fire. That is pair 8 above.
- **Batch R2 is merged in** (99b78f3). Two of its patterns got a twist for units of this batch: `strip-effects` has Cleansing aura for the Seer and Queen Altea, and `spread-infection` has Catching plague for the Hell Talon. The lines that a card prints first were changed so that they fit every twist.
