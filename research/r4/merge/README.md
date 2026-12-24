# R4 merge pass

The record of the merge pass for batch R4 (runbook, section 4). Part 1 joins the checked jobs and settles the points that the coders and the second agents left open ([merge-todo.md](../fill/merge-todo.md)). Part 2 is the consistency check.

## Part 1: StarCraft II, 49 units

The 25 checked jobs of `research/r4/fill/` are joined in `data/units/sc2.json`, in the order Terran, Zerg, Protoss. Nothing else was in that file. These are the changes made on the way. Each can be reversed.

**The game's own words were found.** The second agent on the Carrier and the Tempest found that the StarCraft Wiki's Skins page copies, for every unit, the text the game shows in its skin collection. The notes file now says how to read it. It was read for all 49 units, and it changes three main roles:

| Unit    | Main role before | Now         | Other roles now         |
| ------- | ---------------- | ----------- | ----------------------- |
| Hellion | anti-infantry    | raider      | assault, anti-infantry  |
| Ghost   | anti-infantry    | infiltrator | disabler, anti-infantry |
| Phoenix | anti-air         | raider      | disabler, anti-air      |

The Phoenix also gains the Empire flavour, which follows from its new role and its weapon. The other units keep their roles; their uncertain entry at `roles/primary` says what the line names.

**Coded values that changed for one habit across the game:**

| Unit                                                            | Change                              | Why                                                                              |
| --------------------------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------- |
| Infestor                                                        | main role anti-infantry to disabler | its area snare now has a pattern under control                                   |
| High Templar                                                    | gains disabler as a second role     | Feedback now has a pattern under control                                         |
| Reaper                                                          | loses anti-infantry                 | no rifle of this game does little to vehicles                                    |
| Warp Prism                                                      | loses engineer                      | it builds no structure, like the Vimana                                          |
| Hydralisk, Marine, Marauder                                     | gains the boost trait               | a researched button that moves the unit brings its trait, as Blink and Charge do |
| Overseer, Infestor, Brood Lord, Archon, Hellion, Ghost, Phoenix, and by part 2 Thor, Immortal, Siege Tank, Banshee, Raven, Widow Mine, Swarm Host, Viper, Oracle, Colossus, Mothership, Ultralisk | confidence medium to high           | a cited page is or copies official text on the unit                                    |
| Marine                                                          | confidence high to medium           | the 2012 guide does not count toward high                                        |
| Queen, Overlord, Zergling, Viper                                | path of a recorded rule break       | the path names the term that holds the rule                                      |

**Twelve new pattern ids** are in the registry and linked: `burn-energy`, `tether-to-target`, `steer-delayed-blast`, `fuel-weapon-with-energy`, `spread-favoured-ground`, `boost-production`, `raise-team-cap`, `snare-in-area`, `consume-ally-for-energy`, `merge-into-unit`, `channel-ramping-damage` and `shrug-off-control`. The matchups that named a High Templar, a Ghost or an Infestor alone, for want of a pattern, now have the pattern link beside the unit.

**Asked for and not made:**

- `stall-structure`: `capture-structure` already covers a sabotaged building.
- `rebuild-drones`: `launch-drones` already covers bought replacements.
- `allow-building-targets` (the Baneling's switch): it only changes what the unit picks by itself, and a player picks their own targets. The fit note stays.

**Left as coded, with its uncertain entry:** the families for living ammunition (acid, spines, glaives, spores), the Ghost's rifle (small arms), the Thor's cannon, the Viking's gatling, the mounts (proposals), the Archon as a floating walker, the Medivac as support first, the Adept's speed without a figure, and the Force Field's wait. The rule questions behind them go to the report.

## Part 1, second half: the 36 other units

The second half of the batch was filled on a branch of its own and joined here with a merge commit. Its final files ([merge-todo-b.md](../fill/merge-todo-b.md) names them) are joined in `data/units/hw1.json`, `hw2.json`, `pa.json` and `mechwarrior.json`, nine units each, unchanged. What was settled on them after that, and which of the eighteen proposed patterns were made, is in [README-b.md](README-b.md).

## Part 2: the consistency check of the 49 StarCraft II units

Four agents looked at the 49 units side by side, one per subject. A second agent of the other model family then tried to refute each finding. It ran in the night of 23 to 24 December 2026.

| Subject             | Findings | Confirmed | Not confirmed             |
| ------------------- | -------- | --------- | ------------------------- |
| Registry and notes  | 7        | 7         | 0                         |
| Links between units | 16       | 16        | 0                         |
| Conventions         | 8        | 5         | 3 (CONV-04, 05, 06)       |
| Repeated facts      | 5        | 4         | 1 (FACT-03)               |
| Total               | 36       | 32        | 4                         |

Two confirmed findings held in part only (LINK-13 without the Ravager, LINK-16 without the Disruptor). The skeptics found 5 more of the same kind, which are applied too. [consistency.json](consistency.json) holds every finding with its verdict, and [fixes.json](fixes.json) what was changed.

**Coded values that changed:**

- **Boost trait** for the Marine and the Marauder (Stimpack), as the Hydralisk has it (REGI-02).
- **Confidence high** for 12 more units, because a page they cite copies Blizzard's own words on them (CONV-01, CONV-03, REGI-03 and two found by the skeptic). The notes now say which quote boxes count: an article, a unit page or a race page, not a voice line or a published handbook.
- **Links that missed the unit they spoke of** (LINK-01 to LINK-16). Most named a role that the partner does not have. They now name what it does have, such as `hits:high-air` for Marines and Stalkers against the Banshee, or `weapon:drone-launcher` for the Brood Lord.
- **The Overseer's planted sight** reaches a quarter further, not half again (FACT-01). It changes no band.

**Changed in the notes:** Feedback can still kill an Infestor, a High Templar and a Sentry from full health (REGI-01); how a gun's shot is read when no page gives its speed (REGI-06); supply and the templar merge name their new patterns (REGI-05, CONV-07).

**Rejected, and why:**

- **CONV-04:** the Banshee gets no scout role for its cloak. The tie-break between raider and scout decides it, and the Dark Templar, which has the role, cannot be a raider.
- **CONV-05:** the Raven's scout role stays a reading of step 2. A paragraph in a round-up article is no role label.
- **CONV-06:** the Viking gets no assault role for its walker. No page has it lead a push.
- **FACT-03:** the Interference Matrix lasts as long as the units say. The wiki's figure is already on the clock of normal play.

**For the rule-fix round:** Stimpack is a boost that costs health, so the trait's own pattern (dash) and the pattern that the abilities rule gives (overclock-self) do not match. The Marine and the Marauder join the Kirov in that list (R1, item 58).

**The generator follows the data.** 15 new patterns changed what a seed rolls and how many links can meet. The rule sheet's points table and counts are brought up to date. Seven tests that held a count or a seed now test the behaviour itself. No rule of the sheet changed. One known gap (a lock on a card's own roles can change a weapon's traits) was seen once more and is written there.
