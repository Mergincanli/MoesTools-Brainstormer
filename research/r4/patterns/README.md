# R4 patterns

This is the record of the pattern phase for batch R4 (runbook, section 5). The StarCraft II half comes first. The [second half](#the-second-half) has the patterns of the 36 other units.

## TL;DR

- 15 pattern files were written: 12 new ids and 3 ids that the registry had without a file (`raise-shield`, `mark-target`, `spawn-decoy`).
- Five groups did the work. Each had a writer, then a skeptic of the other model family, then a fix round.
- The skeptics confirmed 91 corrections. All are applied, except one that fell away with the example it was about, one that waits for Mustafa (the remote bomb, below), one that went into the registry instead of the file, and an extra source that the schema has no room for.
- [result.json](result.json) holds each group's report, verdicts and fixes.

## The patterns

| Pattern | New or planned | Category | Linked by | Variants | Examples (RTS + shooter) | Confidence |
|---|---|---|---|---|---|---|
| `burn-energy` | new | control | high-templar, ghost | 7 | 4 + 4 | medium |
| `fuel-weapon-with-energy` | new | weapon-behaviour | oracle | 7 | 3 + 3 | medium |
| `consume-ally-for-energy` | new | conversion | viper | 6 | 2 + 0 | medium |
| `raise-shield` | planned | defence | immortal | 6 | 2 + 2 | medium |
| `shrug-off-control` | new | defence | ultralisk | 4 | 2 + 2 | medium |
| `snare-in-area` | new | control | infestor | 4 | 2 + 2 | high |
| `tether-to-target` | new | weapon-behaviour | cyclone | 6 | 2 + 2 | medium |
| `channel-ramping-damage` | new | weapon-behaviour | corruptor | 7 | 3 + 2 | medium |
| `steer-delayed-blast` | new | weapon-behaviour | disruptor | 6 | 2 + 2 | medium |
| `spread-favoured-ground` | new | support | queen, overlord | 7 | 3 + 2 | high |
| `boost-production` | new | support | queen | 6 | 5 + 1 | high |
| `raise-team-cap` | new | support | overlord, overseer | 6 | 5 + 1 | high |
| `merge-into-unit` | new | mode-change | dark-templar, high-templar | 5 | 3 + 1 | high |
| `spawn-decoy` | planned | stealth-deception | sentry | 6 | 4 + 2 | high |
| `mark-target` | planned | support | raven | 6 | 4 + 2 | medium |

## What the integrator settled

- **`consume-ally-for-energy`** has a new name, "Feed on your own side", because half its variants feed on a unit. The Lich (Warcraft III, Dota 2) is no example of it: it spends a whole life in one gulp, which is `sacrifice-for-allies`.
- **Guardian Shield** (the Sentry) stays with `rally-allies`, as its ward-aura variant. The open question in `dampen-missile-fire` says so now.
- **`snare-in-area`** is not on the hard-control list: the rule sheet (section 6) keeps slows and roots off it.
- **`steer-delayed-blast` and the remote-bomb variant of `self-destruct`** are the same play: you steer a bomb from a safe place and keep your unit. Both files stay as they are for now. Whether a card may hold both is a question for the list of look-alikes in `data/generator/rules.json`, which is Mustafa's.
- **`raise-team-cap`** works only in a game with a team cap. It is an extra ability with a low shooter fit, never a signature.
- **The Raven's missile** no longer asks for an armour-stripping variant: `mark-target` has one.

## Not written

`brace`, `recover-wreck`, `fire-countermeasures` and `retreat-to-base` still have no file, because no unit links them.

## The second half

The 12 patterns of Halo Wars, Halo Wars 2, Planetary Annihilation and MechWarrior: 9 new ids and 3 ids that the registry had without a file.

- Four groups did the work, again with a writer, a skeptic of the other model family and a fix round.
- The skeptics confirmed 72 corrections. All are applied. One of them was a tag that had already been taken out.
- [result-b.json](result-b.json) holds each group's report, verdicts and fixes.

| Pattern | New or planned | Category | Linked by | Variants | Examples (RTS + shooter) | Confidence |
|---|---|---|---|---|---|---|
| `drain-team-funds` | new | mode-change | arbiter, prophet-of-regret, brute-chieftain | 6 | 4 + 1 | high |
| `earn-while-active` | new | support | commander, icarus | 4 | 4 + 2 | high |
| `lose-match-on-death` | new | support | commander | 5 | 3 + 5 | high |
| `ride-on-ally` | new | transport-garrison | skitterer, elemental | 5 | 2 + 1 | high |
| `bond-with-partner` | new | support | hunter | 7 | 3 + 1 | high |
| `intercept-for-allies` | new | defence | shroud, gil-e | 5 | 3 + 2 | medium |
| `ground-slam` | new | weapon-behaviour | colossus, atlas | 7 | 2 + 3 | high |
| `steer-orbital-beam` | new | area | prophet-of-regret | 7 | 3 + 2 | high |
| `double-tap-jam` | new | weapon-behaviour | dire-wolf | 7 | 2 + 2 | medium |
| `drain-health` | planned | conversion | vampire | 8 | 5 + 3 | medium |
| `draw-fire` | planned | defence | hunter-captain | 8 | 6 + 2 | high |
| `jam-sensors` | planned | stealth-deception | raven | 6 | 2 + 5 | high |

### What the integrator settled

- **`drain-team-funds`** is a mode change, not a weapon behaviour: it is a power that is switched on and off, as `overclock-self` is. The registry says so too.
- **The bonded squad** (`bond-with-partner`) holds for two to five bodies. A rule that keeps it at two would have been a new rule.
- **Calling the partner** throws enemies back and does not knock them down, so it needs no place on the hard-control list.
- **Two entries went onto the hard-control list** (`data/generator/rules.json`), both with a stated way out: the stun of `ground-slam` and the held stop of `drain-health`. The rule sheet's count of that list follows with the other counts.
- **`steer-orbital-beam` and `steer-delayed-blast`** both stay. You walk out of the path of the first, and you scatter before the second goes off.
- **`mark-target`** now says that it counters `jam-sensors`, and **`steer-delayed-blast`** names the beam as easy to confuse with it.

### After the final review

The final review found 27 faults in the 27 files and their tags (23 are corrected; [../review/findings.json](../review/findings.json)). Still open:
- **Eight look-alike pairs** wait for Mustafa: rule problem 170 in [../rule-problems.md](../rule-problems.md).
- **Tags for one variant.** The words that fill a card's sentences belong to a whole pattern ([../README.md](../README.md), Left open).
- **`tether-to-target`:** three of its forms need no held key, but the sentence that its tag puts on a card says not to let go. Look at it in the pattern review.

### New sites

Eighteen sites are cited for the first time. The plant test passed on one page of 15 of them. Three could not be tested, because the test's browser got no page: a blog post on XCOM 2, the Warframe wiki and ea.com. The page reader reads all three in full, and the copy-check compared them.
