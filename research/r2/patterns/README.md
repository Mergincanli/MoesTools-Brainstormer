# R2 patterns: Tiberian Dawn and Command & Conquer 4

This is the record of the pattern phase for the first part of batch R2 (runbook, section 5).

## TL;DR

- 10 pattern files were written: 8 new ids and 2 ids that the registry had without a file (`recover-wreck` and `retreat-to-base`).
- Three groups did the work. Each had a writer, then a skeptic of the other model family, then a fix round.
- The skeptics gave 118 verdicts and confirmed 67 corrections. All are applied, except two that need Mustafa's word: folding one twin into the other, and a pair for the "same mechanic" list (below).
- [result.json](result.json) holds each group's report, verdicts and fixes.

## The patterns

| Pattern | New or planned | Category | Linked by | Variants | Examples (RTS + shooter) | Shooter fit | Confidence |
|---|---|---|---|---|---|---|---|
| `unpack-into-base` | new | support | Mobile Construction Vehicle | 5 | 6 + 3 | 2 | high |
| `recover-wreck` | planned | conversion | Engineer (C&C 4) | 6 | 5 + 2 | 3 | high |
| `retreat-to-base` | planned | mobility | Firehawk | 5 | 3 + 2 | 3 | medium |
| `web-between-allies` | new | area | Spider Tank | 5 | 1 + 3 | 3 | high |
| `prime-and-detonate` | new | area | Black Hand | 5 | 2 + 5 | 4 | high |
| `spread-infection` | new | weapon-behaviour | Hijacker | 5 | 2 + 3 | 3 | high |
| `strip-effects` | new | support | Spanner | 6 | 4 + 3 | 3 | high |
| `shed-weapons-for-speed` | new | weapon-behaviour | Avatar | 5 | 2 + 3 | 3 | high |
| `crawl-on-after-death` | new | defence | Cyborg Commando | 5 | 4 + 1 | 4 | high |
| `grab-and-hold` | new | control | Scorpion Tank | 4 | 3 + 3 | 4 | high |

## What the integrator settled

- **No pattern for "makes enemy fire worse".** The id `sap-enemy-fire` was registered before the fill and taken out in the merge pass. The Hijacker's Weapon Scrambler is a ward aura (`rally-allies`), and the Spanner's Weapon Dampeners slow every attack (`dampen-missile-fire`, its slow-all-attacks variant). The text of those two variants was widened a little, so that it is true for the new units as well as for the old ones.
- **`spread-infection`** moved from the category control to weapon-behaviour. It harms and jumps, but it stops nobody, and the category control alone would let it fill the disabler role.
- **The Spanner's System Restore** links `strip-effects` alone. It heals nothing, so `repair-allies` left the unit.
- **`grab-and-hold`** lost a variant that `dash` already has as pin-charge.
- **Workshop words:** `strip-effects` has no "gives" tag. Each tag there is brought to the player in a fixed sentence, and none of those sentences is true for a wipe.
- **The retreat key** belongs to the driver, by an approved rule: only the driver has the keys that move the unit (A5). The generator does not see yet that `retreat-to-base` is such a key, so the pattern is kept off vehicles with a commander until a small change in the code.

## What the generator had to learn

- The points table (section 10 of [generator-rules.md](../../../docs/generator-rules.md)) has a row place for each new pattern. The points come from the formula.
- **Hard control** (section 6): decision 5B says that a stun starts at tier 2, takes a medium or longer cooldown and states the way out. Two new entries follow it: all of `grab-and-hold` as a stun, and the crawl-to-steal variant of `crawl-on-after-death` as a latch.
- [top-30-patterns.md](../../../docs/research/top-30-patterns.md): `prime-and-detonate` (18th) and `grab-and-hold` (24th) come in. Drop in from above and Lay mines drop out, on the same score as others that just missed.

## For Mustafa

These change something he approved or confirmed, so they wait. Until then the current rules hold.

1. **Fold one twin into the other?** `build-structure` has a variant in which a unit drives out and becomes a building for good. That is nearly the same as `unpack-into-base`. Now the two can't share a card. Recommended: make them one pattern.
2. **Two pairs for the "same mechanic" list** (rule A11: two abilities that do the same never share a card). Recommended: yes to both.
   - crawl-to-steal with `hijack-vehicle`: both steal vehicles.
   - the cleanse variant of `repair-allies` with the friend-cleanse variant of `strip-effects`: both clean friends.
3. **What cooldown for an ability that uses up the unit?** A unit that blows itself up, or that becomes a building for good, can press its key once. A card still gives it a cooldown, often a short one, because no generator rule covers this. It touches `self-destruct` and three versions of `unpack-into-base` (for-good, crewed-post and resource-site). Recommended: rule A4 gives such one-way abilities "once per life". The other choice is to leave it.

Each pattern file also has its own open questions for the game design.
