# R4 merge pass, the 36 units of the second half

The record of the merge pass for Halo Wars, Halo Wars 2, Planetary Annihilation and MechWarrior, nine units each. The StarCraft II half and the join of the two are in [README.md](README.md).

## Patterns: which proposals were made

The 36 units asked for eighteen new patterns. Nine are now in the registry and linked. The fit notes that asked for them are gone.

| New pattern | Linked by |
|---|---|
| `drain-team-funds` | Arbiter, Prophet of Regret, Brute Chieftain |
| `steer-orbital-beam` | Prophet of Regret |
| `ground-slam` | Colossus, Atlas (Planetary Annihilation) |
| `ride-on-ally` | Skitterer, Elemental |
| `earn-while-active` | Commander, Icarus |
| `lose-match-on-death` | Commander |
| `bond-with-partner` | Hunter |
| `intercept-for-allies` | Shroud, Gil-E |
| `double-tap-jam` | Dire Wolf |

- `counter-jamming` is a variant of the registered `jam-sensors`, which the Raven now links.
- `detonate-victim` (Vampire) is a variant of `drain-health` now, and the weakening effect that the Hunter Captain's Taunt asked for is one of `draw-fire`. Their fit notes are gone.
- Not made: `detonate-on-release`, `volatile-weapon`, `contest-control-point`, `buff-and-curse-aura`, `deflect-shots`, `drop-spent-weapon` and `throw-wreckage`. The fit notes that name them stay on the units.

The twelve pattern files, with their writers, skeptics and fix rounds, are in [../patterns/README.md](../patterns/README.md).

## The consistency check

Four agents looked at the 36 units side by side, one per subject. Each also settled the open points of its subject from [merge-todo-b.md](../fill/merge-todo-b.md). A second agent of the other model family then tried to refute every finding and every decision. It ran in the night of 23 to 24 December 2026.

| Subject             | Findings | Confirmed | Not confirmed | Open points settled | Overturned by the skeptic |
| ------------------- | -------- | --------- | ------------- | ------------------- | ------------------------- |
| Registry and notes  | 6        | 4         | 2 (REGI-02, 03) | 16                | 0                         |
| Links between units | 13       | 12        | 1 (LINK-08)   | 6                   | 1 (LS-03)                 |
| Conventions         | 8        | 7         | 1 (CONV-06)   | 24                  | 4 (CS-01, 02, 08, 23)     |
| Repeated facts      | 4        | 3         | 1 (FACT-03)   | 4                   | 0                         |
| Total               | 31       | 26        | 5             | 50                  | 5                         |

The skeptics found 8 more of the same kind. Seven are applied, and one is a rule question (below). [consistency-b.json](consistency-b.json) holds every finding and every settled point with its verdict. [fixes-b.json](fixes-b.json) lists what was changed, unit by unit: 25 of the 36 units. A second agent then compared the changed units with the verdicts. It found one missing line and three stale sentences, which are corrected.

## Coded values that changed

| Unit | Change | Why |
|---|---|---|
| Elephant | its machine guns are an alternate weapon with a condition; other roles are now anti-infantry and anti-air | the guns work only while it is deployed, so there is no main weapon |
| Arbiter, Brute Chieftain | Rage and Vortex have a medium recharge | the game's data gives them the same recovery as the Prophet's beam |
| Brute Chieftain | loses area denial, gains anti-infantry | nothing stays on the ground once his vortex moves on |
| Prophet of Regret | his beam is a toggle, not a channel | it works like the other two leader powers |
| Banshee | medium to large | it is an attack flyer, as the Vampire is |
| Hunter Captain | both beams gain the slow trait; disabler becomes a second role | the page it cites for its figures says so |
| Jerome-092 | gains the lineage `spartan` | the pages present this hero as the first game's Spartan again |
| Scarab, Skitterer, Methane Wagon | confidence high to medium | the game's word and the measured figure name different speed bands |
| Phoenix Hawk LAM | confidence high to medium | all of it rests on one established site |
| Dire Wolf | humanoid mech instead of chicken walker; its missiles can also hit infantry and low fliers | the upper body decides the body plan; the manual ties the lock to any enemy |
| Raven | gains its seismic sensor as a passive ability | the notes on design quirks ask for it |
| Gil-E | gains its anti-missile beam as a passive ability | the Shroud has the same thing coded that way |

Twenty links in the matchups were wrong, too loose or missing, and they name the right thing now. Fourteen of them name a pattern where a stand-in stood, or nothing, because the new patterns had no id when the units were written.

**Changed in the notes** (`research/registry-notes/games-r4.md`): who may fire and repair from inside a Pelican (two patches after July), the newest MechWarrior Online patch, a page number of the manual, and where a unit that shoots down shots aimed at teammates links its pattern.

**Rejected, and why:**

- **REGI-02:** the Prophet gets no area denial for his beam. Nothing stays behind it.
- **REGI-03:** the Commander's Capture does not link `drain-team-funds`. A capture ends by itself.
- **LINK-08:** the Phoenix Hawk's link to heavy armour is exact. Its source names the heavy and the assault weights, and both are coded heavy.
- **CONV-06:** the Elemental's guns do not get the finite-ammo trait. The lasers have a load figure too, so it does not tell the guns apart. Only the missiles are shown running out.
- **FACT-03:** the Catapult's sentence on jamming is true. A lock takes twice as long under it, and "much longer" is a fair word for that.

## The sample units and their sentences

2,800 whole units were rolled with the twelve patterns in place, and every pattern came up. Then each of the 71 variants that may be a main ability was rolled as one, and its card and its unit page were read. The page builds its sentences from tags in `data/workshop/words.json`, so a tag must be true for every variant. Seven patterns got other tags for that reason. For example, a power paid with the team's money no longer "makes the wrecks", and drawing fire no longer "takes the hits on the way in".

## For the rule-fix round

- **An open ride with guns fixed forward** is coded two ways: open mount for the Prophet of Regret, casemate for the Ghost. No written rule picks one.
- **Two pairs that may be the same play**, for the list of look-alikes in `data/generator/rules.json`, which is Mustafa's: the steered field of `drain-team-funds` with `steer-orbital-beam`, and the stolen strength of `drain-health` with the power link of `tether-to-target`.
- **The walking generator** stands in two patterns, `generate-income` and `earn-while-active`. It fits the second one better.

## For Mustafa

- **May `lose-match-on-death` turn up on rolled cards before the game has a mode with a leader?** It can today, rarely, and each such card says which mode it needs. Recommended: keep it off until there is such a mode, because without one the card's main power does nothing. That is one block to take out of the pattern file.
