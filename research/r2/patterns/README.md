# R2 patterns

This is the record of the pattern phase of batch R2 (runbook, section 5). The first part is about Tiberian Dawn and Command & Conquer 4. Renegade needed no new pattern. [Kane's Wrath](#kanes-wrath) brought four.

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

## Kane's Wrath

Four pattern files, in two groups. Each had a writer, then a skeptic of the other model family. The skeptics gave 42 verdicts and confirmed 10 corrections. All 10 are applied, and [result-cnc3.json](result-cnc3.json) holds reports and verdicts.

| Pattern | New or planned | Category | Linked by | Variants | Examples (RTS + shooter) | Shooter fit | Confidence |
|---|---|---|---|---|---|---|---|
| `relay-off-ally` | new | weapon-behaviour | Beam Cannon, Venom | 4 | 1 + 3 | 3 | high |
| `spot-for-artillery` | new | support | Shadow Team | 4 | 1 + 3 | 3 | high |
| `grow-segments` | new | progression | Mechapede | 4 | 2 + 3 | 3 | high |
| `brace` | planned since the start, never had an example | defence | Titan (Steel Talons) | 5 | 2 + 3 | 4 | high |

- **What the corrections changed.** A beacon is an active ability, not a deploy; dropping flat is a deploy, not a toggle. Two kinds of brace said that they beat fast raiders and that fast enemies beat them. Five lines were not true for every unit that can print them.
- **What the generator had to learn:** the four rows of the points table and the workshop words. No hard control among them. `brace` is a plain mechanic, so it stays out of the top 30; the top 30 holds the same patterns as before, with places 3 and 4 swapped.
- **Two fit notes went** from the units (Venom and Titan): the variants carry-the-mirror and unshakeable now say what they asked for.
- **Left for the rule-fix round:** `tether-to-target`, variant nearest-first, has the same clash as `brace` had (it beats raiders, and fast enemies beat it). The Raven's Narc and TAG (MechWarrior) could link `spot-for-artillery` too.

### Open questions for the game design

They stand in the pattern files. The two that matter most: what does a mark do when nobody on the team has an arcing gun, and may any teammate's shot bounce off a mirror?
