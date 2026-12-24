# R4 patterns

This is the record of the pattern phase for batch R4 (runbook, section 5). The StarCraft II half is below. The other half's patterns are added when they come in.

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
